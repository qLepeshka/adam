<template>
  <div class="min-h-[600px] w-full p-6">
    <!-- Экран приветствия для повторного теста -->
    <section v-if="showWelcome" class="flex flex-col items-center justify-center text-center min-h-[600px] animate__animated animate__fadeIn">
      <div class="flex flex-col items-center max-w-2xl mx-auto">
        <img src="/img/logo.webp" class="w-32 h-auto mb-6" alt="Selfree" />
        <img :src="genPathImg('MemojiPC.png')" class="max-w-[300px] w-full h-auto mb-6" alt="Тестирование" />

        <h2 class="text-3xl font-bold mb-4 bg-gradient-to-r from-blue-200 via-white to-purple-200 bg-clip-text text-transparent">
          Проверь свой уровень
        </h2>

        <p class="text-lg text-white/90 mb-8">
          {{ isRetake ? 'Давай проверим, как изменился твой уровень!' : 'Узнай за пару минут ответив на несколько вопросов' }}
        </p>

        <button
          class="group relative inline-flex items-center justify-center overflow-hidden rounded-xl bg-white px-8 py-4 font-medium text-[#4c75ff] shadow-lg transition-all duration-300 hover:bg-white/90 hover:shadow-xl"
          @click="showWelcome = false"
        >
          <span class="mr-2">{{ isRetake ? 'Начать тест заново' : 'Пройти тест' }}</span>
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 transition-transform group-hover:translate-x-1" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clip-rule="evenodd" />
          </svg>
        </button>
      </div>
    </section>

    <section v-else-if="!showResults" class="flex flex-col min-h-[600px]">
      <div class="mb-6">
        <div class="flex justify-between items-center text-white/80 mb-2">
          <span class="text-sm font-medium">Вопрос {{ currentQuestionIndex + 1 }} из {{ questions.length }}</span>
          <span class="text-sm font-medium">Баллы: {{ score }}</span>
        </div>
        <div class="w-full h-2 bg-white/20 rounded-full overflow-hidden">
          <div
            class="h-full bg-white transition-all duration-300 rounded-full"
            :style="{ width: `${progressPercentage}%` }"
          ></div>
        </div>
      </div>

      <div v-if="currentQuestion" class="flex-1">
        <h3 class="text-2xl font-bold text-center mb-8 text-white">
          {{ currentQuestion.phrase }}
        </h3>

        <div class="space-y-3 max-w-2xl mx-auto">
          <button
            v-for="(variant, idx) in currentQuestion.wordVariants"
            :key="idx"
            :disabled="answeredIndex !== null"
            :class="[
              'w-full text-left p-4 rounded-xl border-2 transition-all duration-200 transform hover:scale-[1.02]',
              getAnswerButtonClass(idx)
            ]"
            @click="handleAnswer(idx)"
          >
            <span class="text-lg font-medium">{{ variant }}</span>
            <span v-if="answeredIndex === idx" class="ml-auto" :class="isCorrectAnswer(idx) ? 'text-green-600' : 'text-red-600'">
              {{ isCorrectAnswer(idx) ? '✓' : '✗' }}
            </span>
          </button>
        </div>
      </div>
    </section>

    <section v-else class="flex flex-col items-center justify-center text-center min-h-[600px] p-6">
      <div class="bg-white/95 backdrop-blur rounded-3xl p-8 max-w-md w-full">
        <img src="/img/logo.webp" class="w-24 h-auto mx-auto mb-6" alt="Selfree" />

        <div class="w-24 h-24 mx-auto mb-4 bg-gradient-to-br from-[#4c75ff] to-[#7ca9f4] rounded-full flex items-center justify-center shadow-lg">
          <span class="text-3xl font-bold text-white">{{ level?.letter || '?' }}</span>
        </div>

        <h3 class="text-xl text-gray-600 mb-2">Ваш уровень</h3>
        <div class="text-3xl font-bold bg-gradient-to-r from-[#4c75ff] to-[#7ca9f4] bg-clip-text text-transparent mb-4">
          {{ level?.text || 'Не определен' }}
        </div>

        <div class="text-gray-600 mb-6">
          Вы набрали <span class="font-bold">{{ score }} {{ getScoreWordForm(score) }}</span>
        </div>

        <div class="space-y-3">
          <button
            class="w-full py-3 px-4 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
            @click="restartTest"
          >
            Пройти еще раз
          </button>
          <button
            class="w-full py-3 px-4 bg-gradient-to-r from-[#4c75ff] to-[#7ca9f4] text-white rounded-xl font-medium hover:opacity-90 transition-opacity"
            @click="finishTest"
          >
            Сохранить результат
          </button>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
  import { computed, onMounted,ref } from 'vue'

  interface Question {
    id: number
    phrase: string
    wordVariants: string[]
    responseID: number
  }

  interface Level {
    min: number
    max: number
    text: string
    letter: string
  }

  export interface TestResult {
    level: string
    letter: string
    scores: number
    completedAt: string
  }

  const props = defineProps<{
    initialLanguage?: string
    isRetake?: boolean
  }>()

  const emit = defineEmits<{
    (e: 'complete', result: TestResult): void
    (e: 'close'): void
  }>()

  const languageQuestions = {
    eng: [
      { id: 1, phrase: "I _____ a teacher", wordVariants: ["am", "are", "be", "is"], responseID: 0 },
      { id: 2, phrase: "_____ two sons", wordVariants: ["She have", "She is", "She get", "She has got"], responseID: 3 },
      { id: 3, phrase: "He_____like basketball", wordVariants: ["doesn't", "not", "don't", "do not"], responseID: 0 },
      { id: 4, phrase: "I'm reading. What _____ doing?", wordVariants: ["you", "are you", "are", "you are"], responseID: 1 },
      { id: 5, phrase: "_____ he go for a walk every evening?", wordVariants: ["Does", "Has", "Is", "Do"], responseID: 0 },
      { id: 6, phrase: "_____ some apples in the plastic bag.", wordVariants: ["It is", "There is", "There are", "There isn't"], responseID: 2 },
      { id: 7, phrase: "There isn't _____ fruit in the shop.", wordVariants: ["some", "any", "the", "a"], responseID: 1 },
      { id: 8, phrase: "_____ you play chess?", wordVariants: ["Are", "Can", "Know", "Have"], responseID: 1 },
      { id: 9, phrase: "What are you doing now? I _____ a letter.", wordVariants: ["is writing", "be writing", "write", "am writing"], responseID: 3 },
      { id: 10, phrase: "Do you like _____ there?", wordVariants: ["to working", "working", "worked", "work"], responseID: 1 },
      { id: 11, phrase: "I _____ to Ann's party last week.", wordVariants: ["gone", "went", "was", "were"], responseID: 1 },
      { id: 12, phrase: "Why _____ yesterday?", wordVariants: ["were you late", "you were late", "you lated", "you was late"], responseID: 0 },
      { id: 13, phrase: "Mike _____ to visit his parents on Sunday.", wordVariants: ["can", "will", "is going", "Mus"], responseID: 2 },
      { id: 14, phrase: "Kate is good at maths but Jack is _____.", wordVariants: ["good", "badly", "better", "Well"], responseID: 2 },
      { id: 15, phrase: "Nick _____ this film.", wordVariants: ["seen already", "already seen", "has already seen", "have already seen"], responseID: 2 }
    ],
    pol: [
      { id: 1, phrase: "Kasia jest _____.", wordVariants: ["student", "studentem", "studentka", "studentka"], responseID: 2 },
      { id: 2, phrase: "Anna lubi _____ ksiazki.", wordVariants: ["czyta", "czytal", "czytac", "czytala"], responseID: 2 },
      { id: 3, phrase: "_____ jest godzina?", wordVariants: ["Czyja", "Ktora", "Ktora", "Jaka"], responseID: 2 },
      { id: 4, phrase: "Wczoraj byla _____ pogoda.", wordVariants: ["ladno", "ladna", "ladna", "ladne"], responseID: 2 },
      { id: 5, phrase: "To jest jeden z najpiekniejszych zamkow w _____.", wordVariants: ["Polszcze", "Polska", "Polsce", "Polske"], responseID: 2 },
      { id: 6, phrase: "W poniedzialek Maria ____ do lekarza.", wordVariants: ["poszedla", "pojde", "poszla", "pojda"], responseID: 2 },
      { id: 7, phrase: "Do Warszawy jade _____.", wordVariants: ["na autobusie", "przy автобусie", "autобuseм", "autobusa"], responseID: 2 },
      { id: 8, phrase: "Prosze zwrocic sie ____ informacji, jesli potrzebuja panstwo pomocy.", wordVariants: ["na", "u", "do", "z"], responseID: 2 },
      { id: 9, phrase: "W programie wieczoru goscinnie ____ chor akademicki.", wordVariants: ["nastapi", "wystapi", "odbedzie sie", "powstanie"], responseID: 1 },
      { id: 10, phrase: "_____ plany mamy do realizacji w czerwcu?", wordVariants: ["Ktore", "Jakie", "Ktorzy", "Jacy"], responseID: 1 },
      { id: 11, phrase: "Gazeta rozbudowala swoja strukture, ____ liczne dzialy i dodatki tematyczne.", wordVariants: ["tworzaca", "tworzace", "tworzac", "tworzyl"], responseID: 2 },
      { id: 12, phrase: "Dzieci znow ida do wody, zawolaj ____!", wordVariants: ["ja", "ich", "nich", "je"], responseID: 3 },
      { id: 13, phrase: "Brad Pitt od lat znajduje sie w czolowkach rankingow ____ акторow.", wordVariants: ["najprzystojniejszych", "najprzystojniejsi", "najprzystojniejsze", "samych przystojnych"], responseID: 0 },
      { id: 14, phrase: "Atrakcja jest fakt, ze po parku spaceruja piekne, kolorowe ____.", wordVariants: ["pawie", "pawy", "pawowie", "pawia"], responseID: 0 },
      { id: 15, phrase: "Uwielbial podroze, ____ te w gorskie rejony.", wordVariants: ["chociaz", "dopiero", "zwlaszcza", "poniewaz"], responseID: 2 }
    ]
  }

  const levels: Level[] = [
    { min: 0, max: 2, text: 'Beginner', letter: 'A1' },
    { min: 3, max: 5, text: 'Elementary', letter: 'A2' },
    { min: 6, max: 8, text: 'Pre-intermediate', letter: 'B1' },
    { min: 9, max: 11, text: 'Intermediate', letter: 'B2' },
    { min: 12, max: 13, text: 'Upper-intermediate', letter: 'C1' },
    { min: 14, max: 15, text: 'Advanced', letter: 'C2' }
  ]

  // Состояние
  const showWelcome = ref(true)
  const showResults = ref(false)
  const questions = ref<Question[]>([])
  const currentQuestionIndex = ref(0)
  const score = ref(0)
  const answeredIndex = ref<number | null>(null)
  const isAnswering = ref(false)
  const userLanguage = ref(props.initialLanguage || 'eng')

  onMounted(() => {
    loadQuestions()
  })

  const loadQuestions = () => {
    const langQuestions = languageQuestions[userLanguage.value as keyof typeof languageQuestions] || languageQuestions.eng
    questions.value = [...langQuestions].sort(() => Math.random() - 0.5)
  }

  const currentQuestion = computed(() => questions.value[currentQuestionIndex.value])

  const progressPercentage = computed(() => {
    return (currentQuestionIndex.value / questions.value.length) * 100
  })

  const level = computed(() => {
    return levels.find(l => score.value >= l.min && score.value <= l.max) || levels[0]
  })

  const getAnswerButtonClass = (index: number) => {
    if (answeredIndex.value === null) {
      return 'bg-white border-gray-200 hover:border-[#4c75ff] hover:shadow-md'
    }

    if (answeredIndex.value === index) {
      return isCorrectAnswer(index)
        ? 'bg-green-50 border-green-500 shadow-md'
        : 'bg-red-50 border-red-500 shadow-md'
    }

    if (isCorrectAnswer(index) && answeredIndex.value !== null) {
      return 'bg-green-50 border-green-300 opacity-75'
    }

    return 'bg-white border-gray-200 opacity-50'
  }

  const isCorrectAnswer = (index: number) => {
    return currentQuestion.value?.responseID === index
  }

  const handleAnswer = (index: number) => {
    if (isAnswering.value || answeredIndex.value !== null) return

    isAnswering.value = true
    answeredIndex.value = index

    if (isCorrectAnswer(index)) {
      score.value++
    }

    setTimeout(() => {
      answeredIndex.value = null
      isAnswering.value = false

      if (currentQuestionIndex.value + 1 < questions.value.length) {
        currentQuestionIndex.value++
      } else {
        showResults.value = true
      }
    }, 1000)
  }

  const restartTest = () => {
    currentQuestionIndex.value = 0
    score.value = 0
    showResults.value = false
    showWelcome.value = true
    loadQuestions()
  }

  const finishTest = () => {
    const result: TestResult = {
      level: level.value.text,
      letter: level.value.letter,
      scores: score.value,
      completedAt: new Date().toISOString()
    }

    emit('complete', result)
  }

  const getScoreWordForm = (scores: number) => {
    if (scores % 10 === 1 && scores % 100 !== 11) return 'балл'
    if ([2, 3, 4].includes(scores % 10) && ![12, 13, 14].includes(scores % 100)) return 'балла'
    return 'баллов'
  }

  const genPathImg = (imgName: string) => {
    return `/img/Questionnaire/${imgName}`
  }
</script>

<style scoped>
  .animate__animated {
    animation-duration: 0.5s;
    animation-fill-mode: both;
  }

  .animate__fadeIn {
    animation-name: fadeIn;
  }

  .animate__fadeInDown {
    animation-name: fadeInDown;
  }

  @keyframes fadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  @keyframes fadeInDown {
    from {
      opacity: 0;
      transform: translate3d(0, -20px, 0);
    }
    to {
      opacity: 1;
      transform: translate3d(0, 0, 0);
    }
  }
</style>