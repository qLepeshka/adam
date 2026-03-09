import { defineStore } from 'pinia';

type MenuState = {
  loadingCount: number; /** Сколько активных "лоадингов" сейчас (реэнтрантно). */
  spinnerMessage: string; /** Текст спиннера (последний актуальный). */
  isMobileMenuOpen: boolean; /** Открыто ли мобильное меню. */
};


export const useMenuStore = defineStore('menu', {
  state: (): MenuState => ({
    loadingCount: 0,
    spinnerMessage: '',
    isMobileMenuOpen: false,
  }),

  getters: {
    showSpinner: (s): boolean => s.loadingCount > 0,
  },

  actions: {
    /**
     * Увеличивает счетчик активных загрузок.
     * Если передан message — обновляет текст спиннера.
     */
    startLoading(message?: string): void {
      // гарантируем неотрицательное значение (на случай внешних мутаций/рассинхрона)
      if (this.loadingCount < 0) this.loadingCount = 0;

      this.loadingCount += 1;

      const nextMessage = (message ?? '').trim();
      if (nextMessage) this.spinnerMessage = nextMessage;
    },

    /**
     * Уменьшает счетчик активных загрузок.
     * Очищает сообщение только когда loadingCount становится 0.
     */
    stopLoading(): void {
      if (this.loadingCount <= 0) {
        this.loadingCount = 0;
        return;
      }

      this.loadingCount -= 1;

      if (this.loadingCount === 0) {
        this.spinnerMessage = '';
      }
    },

    /** Форс-сброс (удобно для debug / аварийных сценариев). */
    resetLoading(): void {
      this.loadingCount = 0;
      this.spinnerMessage = '';
    },

    openMobileMenu(): void {
      this.isMobileMenuOpen = true;
    },

    closeMobileMenu(): void {
      this.isMobileMenuOpen = false;
    },

    toggleMobileMenu(): void {
      this.isMobileMenuOpen = !this.isMobileMenuOpen;
    },
  },
  persist: {
    pick: ['isMobileMenuOpen'],
  },
});
