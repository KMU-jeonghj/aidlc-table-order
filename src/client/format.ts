/** 8000 → "8,000원" */
export function formatPrice(price: number): string {
  return `${price.toLocaleString('ko-KR')}원`;
}

/**
 * UTC 시각을 브라우저 시간대의 "2026-12-28 14:05" 형태로 바꾼다.
 * Intl의 한국어 날짜 모양은 실행 환경마다 달라서 직접 만든다.
 */
export function formatOrderedAt(orderedAt: string): string {
  const date = new Date(orderedAt);
  const twoDigits = (value: number) => String(value).padStart(2, '0');
  const day = [date.getFullYear(), twoDigits(date.getMonth() + 1), twoDigits(date.getDate())];
  return `${day.join('-')} ${twoDigits(date.getHours())}:${twoDigits(date.getMinutes())}`;
}
