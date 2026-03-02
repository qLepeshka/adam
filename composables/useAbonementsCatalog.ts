/**
 * @file composables/useAbonementsCatalog.ts
 * @description
 * Composable для каталога абонементов (карточки/табы/мэппинг API).
 *
 * Источник истины (бек):
 * - GET /catalog/
 *
 * Что делает:
 * - Подтягивает спецпредложения и стандартные офферы.
 * - Приводит данные к UI-моделям карточек.
 * - Держит состояние табов и активных карточек.
 */
import { computed, ref } from 'vue';

export type AbonementTabKey = 'S' | 'M' | 'L' | 'IND';

export type Tab = {
  key: AbonementTabKey;
  label: string;
};

export type PriceCard = {
  id: string;
  lessonsCount: number;
  bonusCount: number;
  minutes: number;
  pricePerLesson: number;
  totalPrice: number;
  saving: number;
  showBadge?: boolean;
  badgeText?: string;
  isIndividual?: boolean;
};

type SpecialOffer = {
  id: number;
  student_id: number;
  abonement_id: number;
  custom_price: number;
  is_active: boolean;
  expires_at: string;
  abonement_name: string;
  regular_price: number;
  session_count: number;
  duration_days: number;
  description: string;
  class_type_id?: number;
};

type RegularOffer = {
  id: number;
  name: string;
  price: number;
  session_count: number;
  duration_days: number;
  description: string;
  is_active: boolean;
  class_type_id?: number;
};

type CatalogResponse = {
  special_offers: SpecialOffer[];
  regular_offers: RegularOffer[];
};

type CardMeta = {
  tab: AbonementTabKey;
  isSpecial: boolean;
  name: string;
};

function computeBonusCount(lessonsCount: number): number {
  return lessonsCount >= 32 ? 8 : lessonsCount >= 16 ? 4 : lessonsCount >= 8 ? 2 : 1;
}

export function useAbonementsCatalog() {
  const { makeRequestAxios } = useAxios();

  const isLoading = ref(false);

  const tabs = ref<Tab[]>([]);
  const activeTab = ref<AbonementTabKey>('S');

  // данные для рендера
  const cardsByTab = ref<Partial<Record<AbonementTabKey, PriceCard[]>>>({});

  // мета для payload buy
  const metaById = ref<Record<string, CardMeta>>({});

  const hasLoaded = computed(() => Object.keys(cardsByTab.value).length > 0);

  const activeCards = computed<PriceCard[]>(() => cardsByTab.value[activeTab.value] ?? []);

  function setTab(key: AbonementTabKey): void {
    activeTab.value = key;
  }

  function getBuyPayload(id: string): (CardMeta & { id: string }) | null {
    const meta = metaById.value[id];
    if (!meta) return null;
    return { id, ...meta };
  }

  async function ensureLoaded(force = false): Promise<void> {
    if (!force && hasLoaded.value) return;

    isLoading.value = true;
    const { data, error } = await makeRequestAxios<CatalogResponse>('GET', 'catalog/');
    isLoading.value = false;

    if (error || !data) return;

    const mapped: Partial<Record<AbonementTabKey, PriceCard[]>> = {};
    metaById.value = {};

    const tabLabels: Record<AbonementTabKey, string> = {
      S: 'Абонемент S',
      M: 'Абонемент M',
      L: 'Абонемент L',
      IND: 'Индивидуальный',
    };

    const typeIdToTabKey: Record<number, AbonementTabKey> = {
      1: 'L',
      2: 'M',
      3: 'S',
    };

    const MINUTES_PER_SESSION = 20;

    function pushCard(tab: AbonementTabKey, card: PriceCard): void {
      if (!mapped[tab]) mapped[tab] = [];
      mapped[tab].push(card);
    }

    function mapOffer(
      offer: SpecialOffer | RegularOffer,
      isSpecial: boolean,
    ): { tab: AbonementTabKey; card: PriceCard; meta: CardMeta } {
      const id = String(offer.id);
      const lessonsCount = offer.session_count;

      let price: number;
      let name: string;

      if (isSpecial && 'custom_price' in offer && 'abonement_name' in offer) {
        price = Number(offer.custom_price);
        name = offer.abonement_name;
      } else if ('price' in offer && 'name' in offer) {
        price = Number(offer.price);
        name = offer.name;
      } else {
        // на всякий: если бек прислал неожиданный тип
        price = 0;
        name = 'Абонемент';
      }

      const regularPrice =
        isSpecial && 'regular_price' in offer ? Number(offer.regular_price) : price;

      const totalPrice = Math.round(price);
      const pricePerLesson = lessonsCount > 0 ? Math.round(totalPrice / lessonsCount) : 0;
      const saving = Math.max(0, Math.round(regularPrice - price));
      const showBadge = saving > 0 || lessonsCount >= 32;

      const classTypeId = 'class_type_id' in offer ? offer.class_type_id : undefined;

      let tab: AbonementTabKey = 'S';
      let minutes = MINUTES_PER_SESSION;

      if (isSpecial) {
        tab = 'IND';
        minutes =
          classTypeId && typeIdToTabKey[classTypeId]
            ? classTypeId === 1
              ? 60
              : classTypeId === 2
                ? 40
                : 20
            : 60;
      } else if (classTypeId && typeIdToTabKey[classTypeId]) {
        tab = typeIdToTabKey[classTypeId];
        minutes = classTypeId === 1 ? 60 : classTypeId === 2 ? 40 : 20;
      } else {
        const lower = name.toLowerCase();
        if (lower.includes('ind') || offer.duration_days === 0) {
          tab = 'IND';
          minutes = 60;
        } else if (lower.includes('l') && !lower.includes('ind')) {
          tab = 'L';
          minutes = 60;
        } else if (lower.includes('m')) {
          tab = 'M';
          minutes = 40;
        } else {
          tab = 'S';
          minutes = 20;
        }
      }

      const bonusCount = computeBonusCount(lessonsCount);

      const isIndividual = tab === 'IND';
      const canShowInstallmentBadge = !isIndividual && showBadge;

      const card: PriceCard = {
        id,
        lessonsCount,
        bonusCount,
        minutes,
        pricePerLesson,
        totalPrice,
        saving,
        showBadge: canShowInstallmentBadge,
        badgeText: canShowInstallmentBadge ? 'Можно в рассрочку!' : undefined,
        isIndividual,
      };

      const meta: CardMeta = { tab, isSpecial, name };

      return { tab, card, meta };
    }

    // regular
    for (const o of data.regular_offers) {
      const { tab, card, meta } = mapOffer(o, false);
      pushCard(tab, card);
      metaById.value[card.id] = meta;
    }

    // special
    for (const o of data.special_offers) {
      const { tab, card, meta } = mapOffer(o, true);
      pushCard(tab, card);
      metaById.value[card.id] = meta;
    }

    // tabs
    const tabOrder: AbonementTabKey[] = ['S', 'M', 'L', 'IND'];
    tabs.value = tabOrder
      .filter(k => (mapped[k]?.length ?? 0) > 0)
      .map(k => ({ key: k, label: tabLabels[k] }));

    cardsByTab.value = mapped;

    // activeTab: если текущей вкладки нет — ставим первую доступную
    if (
      !cardsByTab.value[activeTab.value] ||
      (cardsByTab.value[activeTab.value]?.length ?? 0) === 0
    ) {
      activeTab.value = tabs.value[0]?.key ?? 'S';
    }
  }

  function reset(): void {
    tabs.value = [];
    activeTab.value = 'S';
    cardsByTab.value = {};
    metaById.value = {};
    isLoading.value = false;
  }

  return {
    // state
    isLoading,
    tabs,
    activeTab,
    activeCards,

    // methods
    setTab,
    ensureLoaded,
    reset,
    getBuyPayload,
  };
}
