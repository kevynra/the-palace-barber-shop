window.PALACE_CONFIG = {
  // Pega aquí tus credenciales de Supabase cuando crees el proyecto gratis en supabase.com
  // Mientras estén vacías, el panel funciona en modo prueba local (localStorage).
  supabaseUrl: 'https://butkysoblyoterrorcnb.supabase.co',
  supabaseAnonKey: 'sb_publishable_t161RHyum2YimRJGwZLiIg_SCyu4IRT',
  tableName: 'site_config',
  rowId: 'main',
  localStorageKey: 'palace_barber_content_v1',

  defaultContent: {
    business: {
      name: 'The Palace Barber Shop',
      shortName: 'the palace',
      city: 'Cali, Colombia',
      address: 'Cl. 52 #12-50, Villa Colombia',
      district: 'Comuna 8, Cali 760011',
      landmark: 'Parque Villacolombia · Comuna 8',
      hoursLabel: 'Abre desde las 9:30 a. m.',
      hoursNote: 'Confirmar disponibilidad nocturna por WhatsApp',
      whatsappNumber: '573017419663',
      phoneDisplay: '+57 301 7419663',
      instagramHandle: '@the_palace_barber_12',
      instagramUrl: 'https://www.instagram.com/the_palace_barber_12/',
      lat: 3.447786,
      lng: -76.499222,
      mapUrl:
        'https://www.google.com/maps/search/?api=1&query=3.447786,-76.499222'
    },
    manifesto: {
      eyebrow: 'CALI, COLOMBIA · DESDE LAS 9:30 A. M.',
      headline:
        'Precisión en cada trazo. Un espacio en Villa Colombia donde el corte clásico y el fade moderno conviven sin prisa.',
      body:
        'En la Calle 52 #12-50 trabajamos el detalle a navaja y máquina con atención directa, ambiente tranquilo y la confianza de más de cien clientes en Cali.'
    },
    reviews: {
      score: '4.9',
      countText: 'Basado en 126 opiniones verificadas en Cali',
      quote: '“Excelente atención, puntualidad y cortes limpios que hacen volver.”'
    },
    services: [
      {
        title: 'Corte Clásico & Fade',
        description: 'Degradado bajo, medio o alto, tijera en zona superior y acabado limpio en contornos.',
        price: 'Consultar tarifa'
      },
      {
        title: 'Diseño & Ritual de Barba',
        description: 'Perfilado simétrico a navaja, rebaje uniforme e hidratación para cuidar la piel.',
        price: 'Consultar tarifa'
      },
      {
        title: 'Combo Corte + Barba',
        description: 'Sesión completa de cabello y barba en armonía, más peinado final con producto.',
        price: 'Consultar tarifa'
      },
      {
        title: 'Perfilado de Cejas & Detalles',
        description: 'Limpieza natural con navaja para enmarcar la mirada sin perder definición.',
        price: 'Consultar tarifa'
      }
    ]
  }
};
