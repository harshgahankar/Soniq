// X1 charge curve. Ten minutes is 5 h of 40 (12.5%), slowing above 80% to reach full at 90 minutes.
export const levelAt = (min) => (min <= 64 ? min * 1.25 : 80 + 20 * (1 - Math.pow(1 - (min - 64) / 26, 2)))
export const minutesAt = (level) => (level <= 80 ? level / 1.25 : 64 + 26 * (1 - Math.sqrt(1 - (level - 80) / 20)))
