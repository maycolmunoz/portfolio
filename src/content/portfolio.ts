import type { Component } from 'vue'
import { site } from './site'
import {
  IconApi,
  IconBrandAlpineJs,
  IconBrandBootstrap,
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
  IconBrandReact,
  IconBrandTailwind,
  IconBrandVite,
  IconBrandVue,
  IconBuildingCommunity,
  IconBuildingSkyscraper,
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
}

export interface EducationItem {
  title: string
  link?: string
  description: string
}

export const personalInfo: PersonalInfo = {
  name: 'Maycol',
  lastName: 'Muñoz',
  role: 'Desarrollador Full Stack',
  facts: [
    { label: 'Experiencia', value: '1+ años' },
    { label: 'Estudios', value: 'Ingeniería de Sistemas', ongoing: true },
    { label: 'Idiomas', value: 'Español · Inglés A2' },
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
    role: 'Desarrollador Web',
    period: '05/2025 - 05/2026',
    bullets: [
      'Desarrollé aplicaciones web con Laravel, priorizando rendimiento, seguridad y buenas prácticas.',
      'Implementé paneles de administración con Filament para centralizar la gestión interna y unificar flujos de trabajo.',
      'Construí interfaces con Blade, Tailwind CSS y Alpine.js, mejorando la experiencia de uso.',
      'Gestioné el código con Git y GitHub en un flujo colaborativo, con ramas y revisiones.',
    ],
  },
]

export const education: EducationItem[] = [
  {
    title: 'Ingeniería de Sistemas',
    link: 'https://www.unad.edu.co/',
    description:
      'Universidad Nacional Abierta y a Distancia (UNAD) · 2022 – Presente. Estudios en curso en diseño, desarrollo y gestión de sistemas.',
  },
  {
    title: 'Desarrollo Frontend con React',
    link: 'https://www.alura.com.br/',
    description:
      'Alura + Oracle Next Education · 01/2023 – 06/2023. Formación intensiva en interfaces de usuario modernas con React.',
  },
  {
    title: 'Diplomado en Desarrollo de Aplicaciones Web',
    link: 'https://www.utp.edu.co/',
    description:
      'Universidad Tecnológica de Pereira (UTP) · 04/2022 – 12/2022. Formación en aplicaciones web funcionales y escalables.',
  },
  {
    title: 'Desarrollo Fullstack',
    link: 'https://github.com/Launch-X-Latam',
    description: 'Launch X · 02/2022 – 05/2022. Proyectos fullstack con JavaScript y Vue.js.',
  },
]

export interface Project {
  stack: string[]
  title: string
  stars: number
  img?: string
  description: string
  repository: string
  link?: string
}

export const projects: Project[] = [
  {
    stack: ['Laravel 12', 'MoonShine', 'RBAC', 'Modular'],
    title: 'Orion',
    stars: 17,
    img: 'https://github.com/maycolmunoz/orion/blob/main/_docs/image.png?raw=true',
    description:
      'Starter kit open source para crear paneles de administración en Laravel con MoonShine: arquitectura modular, RBAC y una base lista para extender sin repetir la configuración inicial.',
    repository: 'https://github.com/maycolmunoz/orion',
    link: 'https://github.com/maycolmunoz/orion',
  },
  {
    stack: ['Laravel', 'Vue', 'JWT', 'API REST'],
    title: 'Aventuro',
    stars: 6,
    img: 'https://github.com/maycolmunoz/aventuro/blob/main/_docs/front/home.webp?raw=true',
    description:
      'Agencia de viajes con API en Laravel y frontend en Vue. Los usuarios exploran paquetes, gestionan reservas y acceden a su cuenta mediante autenticación JWT.',
    repository: 'https://github.com/maycolmunoz/aventuro',
    link: 'https://youtu.be/1F4ABE5Gtbc',
  },
  {
    stack: ['Laravel 10', 'Livewire 3', 'Filament', 'MercadoPago'],
    title: 'Comprana',
    stars: 1,
    img: 'https://github.com/maycolmunoz/comprana/blob/main/_docs/imgs/inicio.webp?raw=true',
    description:
      'Plataforma de entrega de comestibles con catálogo, carrito y pago con MercadoPago. Laravel 10, Livewire 3 y Filament para la gestión de productos y pedidos.',
    repository: 'https://github.com/maycolmunoz/comprana',
    link: 'https://youtu.be/ZDsoQOYZTCI',
  },
]
