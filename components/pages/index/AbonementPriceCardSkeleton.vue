<template>
  <div class="relative">
    <div class="flex h-full flex-col overflow-hidden rounded-[26px] bg-[#F2F4F9] p-5">
      <div class="h-[30px] w-full animate-pulse rounded-[8px] bg-[#E1E4EB]" />

      <div class="mt-5 space-y-3">
        <div class="flex items-center gap-3">
          <div class="h-5 w-5 animate-pulse rounded-full bg-[#E1E4EB]" />
          <div class="h-[14px] flex-1 animate-pulse rounded-[8px] bg-[#E1E4EB]" />
        </div>
        <div class="flex items-center gap-3">
          <div class="h-5 w-5 animate-pulse rounded-full bg-[#E1E4EB]" />
          <div class="h-[14px] flex-1 animate-pulse rounded-[8px] bg-[#E1E4EB]" />
        </div>
        <div class="flex items-center gap-3">
          <div class="h-5 w-5 animate-pulse rounded-full bg-[#E1E4EB]" />
          <div class="h-[14px] flex-1 animate-pulse rounded-[8px] bg-[#E1E4EB]" />
        </div>
      </div>

      <div class="mx-auto mt-5 h-[40px] w-[180px] animate-pulse rounded-[8px] bg-[#E1E4EB]" />
      <div class="mx-auto mt-2 h-[20px] w-[120px] animate-pulse rounded-[8px] bg-[#E1E4EB]" />

      <div class="abonement-divider -mx-6 my-5 h-px w-[calc(100%+3rem)]" />

      <div class="mt-auto">
        <div class="h-[47px] w-full animate-pulse rounded-[15px] bg-[#E1E4EB]" />
      </div>
    </div>
  </div>
</template>

<style scoped>
  .abonement-divider {
    height: 1px;
    background-image: repeating-linear-gradient(
      to right,
      rgba(31, 35, 48, 0.18) 0px,
      rgba(31, 35, 48, 0.18) 14px,
      transparent 14px,
      transparent 26px
    );
    background-position: center;
    background-size: auto 1px;
    background-repeat: repeat-x;
  }
</style>
