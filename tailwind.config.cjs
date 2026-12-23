module.exports = {
      content: ['./index.html', './assets/*.js'],
      darkMode: 'class',
      theme: {
        extend: {
          fontFamily: {
            sans: ['Inter', 'sans-serif'],
            mono: ['JetBrains Mono', 'monospace'],
          },
          colors: {
            // Evergreen brand palette: Tailwind's default shades in use, remapped.
            gray: {
              200: '#F6F4EE',
              400: '#A9BCB4',
            },
            slate: {
              100: '#F6F4EE',
              200: '#F6F4EE',
              300: '#C3D9D1',
              400: '#A9BCB4',
              700: '#3F6B61',
              800: '#2C5048',
              900: '#1A3530',
            },
            cyan: {
              200: '#A9E2D8',
              300: '#82D2C4',
              400: '#82D2C4',
              500: '#82D2C4',
              600: '#176B61',
              700: '#176B61',
              800: '#3F6B61',
              900: '#1F5249',
              950: '#1F5249',
            },
            indigo: {
              300: '#BBA6F5',
              400: '#BBA6F5',
              600: '#6552AE',
              700: '#5B4A9E',
              800: '#7F6BC4',
            },
            amber: {
              200: '#F0CE93',
              300: '#E8B45A',
              700: '#8A5A12',
              950: '#3A2F17',
            },
            fuchsia: {
              300: '#F2917F',
            },
            brand: {
              50: '#EAF7F4',
              100: '#D5F0EA',
              400: '#82D2C4',
              500: '#82D2C4',
              600: '#176B61',
              900: '#1F5249',
            },
            accent: {
              400: '#E8B45A',
              500: '#256359',
              600: '#256359',
            }
          }
        }
      }
    }
