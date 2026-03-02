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
</template>

<script setup lang="ts">
  import { ref } from 'vue';

  import { useAxios } from '#imports';

  const { makeRequestAxios } = useAxios();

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

  /**
   * Path form (пока локально)
   */
  const pathForm = ref({ language: '', goal: '', level: '' });

  onMounted(async () => {
    try {
      const { data, error } = await makeRequestAxios<{
        languageResult?: string | LanguageResultData;
      }>('GET', 'students/studentProfile');

      if (error) {
        // TODO: показать уведомление пользователю
        return;
      }

      if (data?.languageResult) {
        let languageResult = data.languageResult;

        // Парсим если строка
        if (typeof languageResult === 'string')
          try {
            languageResult = JSON.parse(languageResult) as LanguageResultData;
          } catch {
            // TODO: показать уведомление об ошибке
            return;
          }

        pathForm.value = {
          language: languageResult.language || '',
          goal: languageResult.reason || '',
          level: languageResult.assessment || '',
        };
      }
    } catch {
      // TODO: обработка ошибки
    }
  });

  async function onSavePath(): Promise<void> {
    console.log('save path', pathForm.value);

    if (!pathForm.value.language || !pathForm.value.goal || !pathForm.value.level) {
      console.log('Необходимо заполнить все поля');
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
      console.error(error, 'Случилать непредвиденная ошибка');
    }
    console.log(data);
  }

  function onGoTest(): void {
    console.log('goTest');
  }
</script>
