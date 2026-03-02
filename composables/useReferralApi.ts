/**
 * @file composables/useReferralApi.ts
 * @description
 * API для бонусов и реферальных данных.
 *
 * Источник истины (бек):
 * - GET /referral/my-code
 * - GET /referral/validate/:code
 * - GET /referral/my-balance
 *
 * Ошибки:
 * - validateReferralCode: 400 → показываем сообщение бека, иначе общий фолбэк.
 * - остальные методы пробрасывают error текст наверх.
 */

import { ref } from 'vue';

import { useAxios } from '#imports';
import type {
  BonusInfoResponse,
  ReferralCodeResponse,
  ReferralValidationResponse,
} from '~/types/referral';

export function useReferralApi() {
  const { makeRequestAxios } = useAxios();
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  async function getMyReferralCode(): Promise<ReferralCodeResponse> {
    const result = await makeRequestAxios<ReferralCodeResponse>('GET', 'referral/my-code');
    if (result.error) throw new Error(result.error);
    return result.data as ReferralCodeResponse;
  }

  async function validateReferralCode(code: string): Promise<ReferralValidationResponse> {
    const safeCode = encodeURIComponent(code.trim());
    const result = await makeRequestAxios<ReferralValidationResponse>(
      'GET',
      `referral/validate/${safeCode}`,
    );

    if (result.error) {
      if (result.status === 400) throw new Error(result.error);
      throw new Error('Ошибка проверки кода');
    }

    return result.data as ReferralValidationResponse;
  }

  async function getMyBonusInfo(params?: {
    page?: number;
    limit?: number;
  }): Promise<BonusInfoResponse> {
    const result = await makeRequestAxios<BonusInfoResponse>('GET', 'referral/my-balance', params);
    if (result.error) throw new Error(result.error);
    return result.data as BonusInfoResponse;
  }

  return {
    isLoading,
    error,
    getMyReferralCode,
    validateReferralCode,
    getMyBonusInfo,
  };
}
