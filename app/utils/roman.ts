const ROMAN_TABLE: readonly [number, string][] = [
  [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
  [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
  [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
]

/** 1 -> I, 4 -> IV, 2026 -> MMXXVI. Trả về chuỗi rỗng với số nhỏ hơn 1. */
export function toRoman(value: number): string {
  let rest = Math.floor(value)
  let result = ''
  for (const [amount, symbol] of ROMAN_TABLE) {
    while (rest >= amount) {
      result += symbol
      rest -= amount
    }
  }
  return result
}
