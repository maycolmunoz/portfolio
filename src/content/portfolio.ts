import type { Component } from 'vue'
import { site } from './site'
import {
  IconApi,
  IconBrandAlpineJs,
  IconBrandBootstrap,
  IconBrandCSharp,
  IconBrandCss3,
  IconBrandDocker,
  IconBrandGit,
  IconBrandGithub,
  IconBrandHtml5,
  IconBrandInertia,
  IconBrandJavascript,
  IconBrandLaravel,
  IconBrandLivewire,
  IconBrandMysql,
  IconBrandPhp,
  IconBrandPython,
  IconBrandReact,
  IconBrandTailwind,
  IconBrandVite,
  IconBrandVue,
  IconBuildingCommunity,
  IconBuildingSkyscraper,
  IconCoffee,
  IconDatabase,
  IconFileCode,
  IconKey,
  IconLayoutDashboard,
  IconMoonStars,
  IconShieldLock,
  IconTerminal,
} from '@tabler/icons-vue'

export interface ProfileFact {
  label: string
  value: string
  ongoing?: boolean
}

export interface PersonalInfo {
  name: string
  lastName: string
  role: string
  facts: ProfileFact[]
  avatar: string
}

export interface ContactLinks {
  cv: string
  linkedin: string
  github: string
  email: string
  x: string
}

export interface StackItem {
  name: string
  icon: Component
}

export interface StackCategory {
  title: string
  items: StackItem[]
}

export interface ExperienceItem {
  company: string
  location: string
  role: string
  period: string
  bullets: string[]
  testimonial?: {
    quote: string
    source: string
  }
}

export interface EducationItem {
  title: string
  institution: string
  period: string
  description: string
}

export const personalInfo: PersonalInfo = {
  name: 'Maycol',
  lastName: 'Muñoz',
  role: 'Desarrollador Full Stack',
  facts: [
    { label: 'Experiencia', value: '1+ años' },
    { label: 'Stack', value: 'Laravel · Vue' },
    { label: 'Estudios', value: 'Ingeniería de Sistemas', ongoing: true },
    { label: 'Idiomas', value: 'Español nativo · Inglés B1' },
  ],
  avatar: 'https://github.com/maycolmunoz.png?size=200',
}

export const contacts: ContactLinks = {
  cv: '/cv.pdf',
  linkedin: site.social.linkedin,
  github: site.social.github,
  email: 'mailto:macarny4@gmail.com',
  x: site.social.x,
}

export const categorizedStack: StackCategory[] = [
  {
    title: 'BACKEND',
    items: [
      { name: 'PHP', icon: IconBrandPhp },
      { name: 'LARAVEL', icon: IconBrandLaravel },
      { name: 'LIVEWIRE', icon: IconBrandLivewire },
      { name: 'FILAMENT', icon: IconLayoutDashboard },
      { name: 'MOONSHINE', icon: IconMoonStars },
      { name: 'APIS REST', icon: IconApi },
      { name: 'MYSQL', icon: IconBrandMysql },
      { name: 'POSTGRESQL', icon: IconDatabase },
      { name: 'JWT', icon: IconKey },
      { name: 'JAVA', icon: IconCoffee },
      { name: 'C#', icon: IconBrandCSharp },
      { name: 'PYTHON', icon: IconBrandPython },
    ],
  },
  {
    title: 'FRONTEND',
    items: [
      { name: 'VUE', icon: IconBrandVue },
      { name: 'REACT', icon: IconBrandReact },
      { name: 'JAVASCRIPT', icon: IconBrandJavascript },
      { name: 'INERTIA.JS', icon: IconBrandInertia },
      { name: 'BLADE', icon: IconFileCode },
      { name: 'HTML', icon: IconBrandHtml5 },
      { name: 'CSS', icon: IconBrandCss3 },
      { name: 'TAILWIND', icon: IconBrandTailwind },
      { name: 'ALPINE.JS', icon: IconBrandAlpineJs },
      { name: 'BOOTSTRAP', icon: IconBrandBootstrap },
    ],
  },
  {
    title: 'HERRAMIENTAS',
    items: [
      { name: 'GIT', icon: IconBrandGit },
      { name: 'GITHUB', icon: IconBrandGithub },
      { name: 'DOCKER', icon: IconBrandDocker },
      { name: 'VITE', icon: IconBrandVite },
      { name: 'LINUX', icon: IconTerminal },
    ],
  },
  {
    title: 'ARQUITECTURA',
    items: [
      { name: 'CLEAN ARCH', icon: IconBuildingSkyscraper },
      { name: 'MULTITENANT', icon: IconBuildingCommunity },
      { name: 'RBAC', icon: IconShieldLock },
    ],
  },
]

export const experience: ExperienceItem[] = [
  {
    company: 'InnovaDev Solutions',
    location: 'Remoto',
    role: 'Desarrollador y Líder Técnico de Proyectos',
    period: '01/2025 - 05/2026',
    bullets: [
      'Lideré técnicamente proyectos de desarrollo web.',
      'Desarrollé un producto SaaS propio en PHP y Laravel.',
      'Implementé paneles de administración con Filament para centralizar la gestión interna.',
      'Construí interfaces con Blade, Tailwind CSS y Alpine.js; gestioné el código con Git y GitHub.',
    ],
    testimonial: {
      quote:
        'Dejó su huella gracias a su nivel de compromiso, su disposición retadora ante los problemas y una responsabilidad brutal dentro de los procesos de nuestra organización.',
      source: 'Certificación laboral · InnovaDev Solutions',
    },
  },
]

export const education: EducationItem[] = [
  {
    title: 'Ingeniería de Sistemas',
    institution: 'Universidad Nacional Abierta y a Distancia (UNAD)',
    period: '2022 – Actualidad',
    description:
      'Formación virtual en ingeniería de software, sistemas de información y gestión de proyectos de TI. Programa de 149 créditos con acreditación de alta calidad.',
  },
  {
    title: 'Oracle Next Education (ONE) · Front End',
    institution: 'Alura',
    period: '01/2023 – 04/2023',
    description:
      'Programa de 6 formaciones y 343 horas, completado en abril de 2023. Incluye fundamentos de programación, frontend y React.',
  },
  {
    title: 'Diplomado en Desarrollo de Aplicaciones Web',
    institution: 'Universidad Tecnológica de Pereira (UTP)',
    period: '04/2022 – 12/2022',
    description:
      'Diplomado de 200 horas, parte de Misión TIC 2022 Ruta 2 (MinTIC). El programa completo sumó 800 horas en cuatro ciclos.',
  },
]

export interface Project {
  title: string
  stars: number
  img?: string
  description: string
  repository: string
  link?: string
}

export const projects: Project[] = [
  {
    title: 'Orion',
    stars: 17,
    img: 'https://github.com/maycolmunoz/orion/blob/main/_docs/image.png?raw=true',
    description:
      'Starter kit open source para paneles de administración en Laravel con MoonShine. Trae RBAC, módulos desacoplados e instalación guiada para empezar por el dominio y no por la base.',
    repository: 'https://github.com/maycolmunoz/orion',
  },
  {
    title: 'Aventuro',
    stars: 6,
    img: 'https://github.com/maycolmunoz/aventuro/blob/main/_docs/front/home.webp?raw=true',
    description:
      'Agencia de viajes con API REST en Laravel y SPA en Vue. Los usuarios exploran paquetes en un mapa interactivo, reservan y gestionan su cuenta con JWT.',
    repository: 'https://github.com/maycolmunoz/aventuro',
    link: 'https://youtu.be/LnFg3o0-9lM',
  },
  {
    title: 'Comprana',
    stars: 1,
    img: 'https://github.com/maycolmunoz/comprana/blob/main/_docs/imgs/inicio.webp?raw=true',
    description:
      'E-commerce de víveres con catálogo, carrito y checkout con MercadoPago. Laravel + Livewire en la tienda, Filament para la administración y factura PDF automática al aprobar el pago.',
    repository: 'https://github.com/maycolmunoz/comprana',
    link: 'https://youtu.be/gkjH6Vorwv8',
  },
]
