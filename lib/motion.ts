export const ease = [0.22, 1, 0.36, 1] as const;

export const dur = {
  quick: 0.15,
  standard: 0.4,
  large: 0.7,
};

export const reveal = {
  hidden: { opacity: 0, y: 12 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: dur.standard,
      ease,
      delay: Math.min(i, 4) * 0.06,
    },
  }),
};
