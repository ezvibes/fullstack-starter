import 'vuetify/styles';
import { createVuetify } from 'vuetify';
export const vuetify = createVuetify({
  theme: { defaultTheme: 'starter', themes: {
    starter: { dark: false, colors: { primary: '#0F766E', background: '#F4F7F8', surface: '#FFFFFF' } },
  } },
  defaults: { VBtn: { rounded: 'lg', elevation: 0 }, VCard: { rounded: 'xl', elevation: 0 } },
});
