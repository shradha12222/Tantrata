import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { providePrimeNG } from 'primeng/config';
import { MessageService } from 'primeng/api';
import { definePreset } from '@primeng/themes';
import Aura from '@primeng/themes/aura';

import { routes } from './app.routes';

const TantrataTheme = definePreset(Aura, {
  semantic: {
    primary: {
      50: '#f1f4f9',
      100: '#e5e7eb',
      200: '#d1d5db',
      300: '#9ca3af',
      400: '#6b7280',
      500: '#111827',
      600: '#1f2937',
      700: '#0f172a',
      800: '#1f2937',
      900: '#111827',
      950: '#030712',
    },
    focusRing: {
      width: '2px',
      style: 'solid',
      color: 'rgba(17, 24, 39, 0.16)',
      offset: '0',
    },
    colorScheme: {
      light: {
        surface: {
          0: '#ffffff',
          50: '#f9f8f4',
          100: '#f3f4f6',
          200: '#e5e7eb',
          300: '#d1d5db',
          400: '#9ca3af',
          500: '#6b7280',
          600: '#4b5563',
          700: '#374151',
          800: '#1f2937',
          900: '#111827',
          950: '#030712',
        },
        primary: {
          color: '#111827',
          contrastColor: '#ffffff',
          hoverColor: '#1f2937',
          activeColor: '#0f172a',
        },
        highlight: {
          background: '#f1f4f9',
          focusBackground: '#e5e7eb',
          color: '#111827',
          focusColor: '#0f172a',
        },
        formField: {
          background: '#ffffff',
          disabledBackground: '#f3f4f6',
          filledBackground: '#f9f8f4',
          filledHoverBackground: '#f3f4f6',
          filledFocusBackground: '#ffffff',
          borderColor: '#d1d5db',
          hoverBorderColor: '#9ca3af',
          focusBorderColor: '#111827',
          invalidBorderColor: '#dc2626',
          color: '#111827',
          disabledColor: '#6b7280',
          placeholderColor: '#6b7280',
          invalidPlaceholderColor: '#dc2626',
          iconColor: '#6b7280',
        },
        text: {
          color: '#111827',
          hoverColor: '#0f172a',
          mutedColor: '#6b7280',
          hoverMutedColor: '#374151',
        },
        content: {
          background: '#ffffff',
          hoverBackground: '#f8fafc',
          borderColor: '#e5e7eb',
          color: '#111827',
          hoverColor: '#0f172a',
        },
        overlay: {
          select: {
            background: '#ffffff',
            borderColor: '#e5e7eb',
            color: '#111827',
          },
          popover: {
            background: '#ffffff',
            borderColor: '#e5e7eb',
            color: '#111827',
          },
          modal: {
            background: '#ffffff',
            borderColor: '#e5e7eb',
            color: '#111827',
          },
        },
        list: {
          option: {
            focusBackground: '#f1f4f9',
            selectedBackground: '#f1f4f9',
            selectedFocusBackground: '#e5e7eb',
            color: '#374151',
            focusColor: '#111827',
            selectedColor: '#111827',
            selectedFocusColor: '#0f172a',
          },
        },
        navigation: {
          item: {
            focusBackground: '#f8fafc',
            activeBackground: '#f1f4f9',
            color: '#6b7280',
            focusColor: '#111827',
            activeColor: '#111827',
            icon: {
              color: '#6b7280',
              focusColor: '#111827',
              activeColor: '#111827',
            },
          },
        },
      },
    },
  },
});

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(),
    MessageService,
    providePrimeNG({
      theme: {
        preset: TantrataTheme,
        options: {
          darkModeSelector: false,
        },
      },
    }),
  ],
};
