<template>
  <div class="mt-6 max-w-[860px]">
    <div class="max-w-[560px] space-y-6">
      <ui-app-dropdown
        v-model="pathForm.language"
        label="Я изучаю"
        placeholder="Выберите вариант ответа"
        preset="settings"
        options-key="languages"
      />

      <ui-app-dropdown
        v-model="pathForm.goal"
        label="Цель изучения"
        placeholder="Выберите вариант ответа"
        preset="settings"
        options-key="goals"
      />

      <ui-app-dropdown
        v-model="pathForm.level"
        label="Мой текущий уровень знания языка"
        placeholder="Выберите вариант ответа"
        preset="settings"
        options-key="levels"
      />

      <div class="pt-2">
        <ui-app-button
          preset="primary"
          :radius="15"
          :width="190"
          :font-size="18"
          :height="50"
          @click="onSavePath"
        >
          Сохранить
        </ui-app-button>
      </div>
    </div>


    <!-- нижний промо-блок -->
    <div class="mt-20 max-w-[780px]">
      <div class="text-[24px] font-bold text-[#232323]">Хватит гадать — пора проверить!</div>

      <!-- Отображение текущего уровня после теста -->
      <div v-if="userLevel" class="mt-2 flex items-center gap-2">
        <span class="text-sm text-gray-600">Текущий уровень:</span>
        <span class="font-bold text-[#4c75ff]">{{ userLevel.letter }}</span>
        <span class="text-sm text-gray-600">{{ userLevel.text }}</span>
      </div>

      <div class="mt-3 max-w-[560px] text-[16px] leading-[1.45] text-[#283C46]">
        На каком уровне ваш английский язык на самом деле? Проверьте себя прямо сейчас! Бесплатный
        тест покажет ваши сильные стороны и зоны роста.
      </div>

      <div class="mt-8">
        <ui-app-button
          preset="blackGradient"
          :radius="15"
          :font-size="25"
          :height="75"
          :width="420"
          @click="onGoTest"
        >
          Пройти тест
        </ui-app-button>
      </div>
    </div>
  </div>

  <TestModal
    :show="showTestModal"
    :initial-language="pathForm.language"
    @close="showTestModal = false"
    @complete="handleTestComplete"
  />
</template>

<script setup lang="ts">
  import { onMounted,ref } from 'vue';

  import { useAxios } from '#imports';
  import type { TestResult } from '~/components/tests/TestContent.vue';
  import TestModal from '~/components/tests/TestModal.vue';

  const { makeRequestAxios } = useAxios();
  const { setMessage } = useMenuStore();

  export type CreatePathResponse = {
    Reason: string;
    Language: string;
    Assessment: string;
    ShowCourseBanner: boolean;
  };

  interface LanguageResultData {
    language?: string;
    reason?: string;
    assessment?: string;
    showCourseBanner?: boolean;
  }

  export interface GrammarResult {
    level: string;
    letter: string;
    scores: number;
  }

  /**
   * Path form
   */
  const pathForm = ref({ language: '', goal: '', level: '' });

  const showTestModal = ref(false);
  const userLevel = ref<{ letter: string; text: string } | null>(null);

  function onGoTest(): void {
    showTestModal.value = true;
  }

  const loadFromLocalStorage = () => {
    try {
      const paramsUser = localStorage.getItem('paramsUser');
      if (paramsUser) {
        const data = JSON.parse(paramsUser);

        // Загружаем languageResult
        if (data?.languageResult) {
          pathForm.value = {
            language: data.languageResult.language || '',
            goal: data.languageResult.reason || '',
            level: data.languageResult.assessment || '',
          };
          console.log('Загружено из localStorage:', pathForm.value);
        }

        if (data?.grammarResult) {
          userLevel.value = {
            letter: data.grammarResult.letter || '',
            text: data.grammarResult.level || ''
          };
        }
      }
    } catch (error) {
      console.error('Ошибка при загрузке из localStorage:', error);
    }
  };

  const loadUserLevel = () => {
    loadFromLocalStorage();
  };

  const handleTestComplete = async (result: TestResult) => {
    userLevel.value = {
      letter: result.letter,
      text: result.level
    };

    try {
      const paramsUser = localStorage.getItem('paramsUser') || '{}';
      const data = JSON.parse(paramsUser);
      data.grammarResult = {
        level: result.level,
        letter: result.letter,
        scores: result.scores
      };
      localStorage.setItem('paramsUser', JSON.stringify(data));

      await makeRequestAxios('PATCH', 'students/grammar', {
        grammarResult: {
          level: result.level,
          letter: result.letter,
          scores: result.scores
        }
      });

      setMessage('Тест успешно пройден! Ваш уровень обновлен.');
    } catch (error) {
      console.error('Ошибка при сохранении результата:', error);
      setMessage('Ошибка при сохранении результата');
    }
  };

  onMounted(async () => {
    loadFromLocalStorage();

    try {
      const { data, error } = await makeRequestAxios<{
        languageResult?: string | LanguageResultData;
      }>('GET', 'students/studentProfile');

      if (error) {
        return;
      }

      if (data?.languageResult) {
        let languageResult = data.languageResult;

        if (typeof languageResult === 'string')
          try {
            languageResult = JSON.parse(languageResult) as LanguageResultData;
          } catch {
            return;
          }

        pathForm.value = {
          language: languageResult.language || pathForm.value.language,
          goal: languageResult.reason || pathForm.value.goal,
          level: languageResult.assessment || pathForm.value.level,
        };

        const paramsUser = localStorage.getItem('paramsUser') || '{}';
        const data_ = JSON.parse(paramsUser);
        data_.languageResult = {
          language: pathForm.value.language,
          reason: pathForm.value.goal,
          assessment: pathForm.value.level,
          showCourseBanner: false
        };
        localStorage.setItem('paramsUser', JSON.stringify(data_));
      }

      loadUserLevel();

    } catch {
    }
  });

  async function onSavePath(): Promise<void> {
    console.log('save path', pathForm.value);

    if (!pathForm.value.language || !pathForm.value.goal || !pathForm.value.level) {
      setMessage('Необходимо заполнить все поля');
      return;
    }

    const { data, error } = await makeRequestAxios<CreatePathResponse>(
      'PATCH',
      'students/studentProfile',
      {
        languageResult: {
          reason: pathForm.value.goal,
          language: pathForm.value.language,
          assessment: pathForm.value.level,
          showCourseBanner: false,
        },
      },
    );

    if (error) {
      console.error(error, 'Ошибка при сохранении');
      setMessage('Ошибка при сохранении настроек');
    } else {
      try {
        const paramsUser = localStorage.getItem('paramsUser') || '{}';
        const data_ = JSON.parse(paramsUser);
        data_.languageResult = {
          language: pathForm.value.language,
          reason: pathForm.value.goal,
          assessment: pathForm.value.level,
          showCourseBanner: false
        };
        localStorage.setItem('paramsUser', JSON.stringify(data_));
        console.log('Сохранено в localStorage');
      } catch (e) {
        console.error('Ошибка при сохранении в localStorage', e);
      }

      setMessage('Настройки успешно сохранены');
    }
    console.log(data);
  }
</script>