/**
 * Lola Parle — бренд-конфигурация Tailwind.
 * Все цвета взяты из брендбука Lola Parle (см. info/Brandbook.pdf).
 */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#F5E9DD',   // фон приложения
        sand: '#E6D1B5',    // карточки / блоки
        taupe: '#C7A98A',   // заголовки / важное
        coffee: '#A67C58',  // кнопки / CTA / акцент
        ink: '#4A3B32',     // основной текст (мягкий тёмно-коричневый)
        white: '#FFFFFF',   // разделители, модальные окна
      },
      fontFamily: {
        display: ['Poppins', 'sans-serif'], // заголовки, кнопки, цифры
        body: ['Lora', 'serif'],            // основной текст
      },
      fontSize: {
        // H1 mobile по ТЗ
        'h1': ['26px', { lineHeight: '1.25', fontWeight: '600' }],
        'h2': ['22px', { lineHeight: '1.3', fontWeight: '600' }],
        'h3': ['18px', { lineHeight: '1.35', fontWeight: '600' }],
      },
      borderRadius: {
        card: '20px',
        btn: '18px',
        modal: '24px',
      },
      boxShadow: {
        // Очень легкие, размытые тени по ТЗ
        soft: '0 4px 12px rgba(166, 124, 88, 0.1)',
        lift: '0 8px 24px rgba(166, 124, 88, 0.16)',
      },
      transitionDuration: {
        DEFAULT: '300ms',
      },
      transitionTimingFunction: {
        DEFAULT: 'ease-in-out',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'pop-in': {
          '0%': { opacity: '0', transform: 'scale(0.92)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'toast-in': {
          '0%': { opacity: '0', transform: 'translateY(-16px) scale(0.96)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        'shine': {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.3s ease-in-out both',
        'pop-in': 'pop-in 0.3s ease-in-out both',
        'toast-in': 'toast-in 0.3s ease-in-out both',
        'shine': 'shine 1.6s ease-in-out',
      },
    },
  },
  plugins: [],
};
