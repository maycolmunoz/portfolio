import type { Component } from 'vue'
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
import { profile, site } from './data'
import { avatarUrl, deriveProfileFacts, formatPeriod } from './model'

export { profile, site }

const skillIcons: Record<string, Component> = {
  php: IconBrandPhp,
  laravel: IconBrandLaravel,
  livewire: IconBrandLivewire,
  filament: IconLayoutDashboard,
  moonshine: IconMoonStars,
  'rest-api': IconApi,
  jwt: IconKey,
  java: IconCoffee,
  csharp: IconBrandCSharp,
  python: IconBrandPython,
  vue: IconBrandVue,
  react: IconBrandReact,
  javascript: IconBrandJavascript,
  inertia: IconBrandInertia,
  blade: IconFileCode,
  html: IconBrandHtml5,
  css: IconBrandCss3,
  tailwind: IconBrandTailwind,
  alpine: IconBrandAlpineJs,
  bootstrap: IconBrandBootstrap,
  mysql: IconBrandMysql,
  postgresql: IconDatabase,
  git: IconBrandGit,
  github: IconBrandGithub,
  docker: IconBrandDocker,
  vite: IconBrandVite,
  linux: IconTerminal,
  'clean-architecture': IconBuildingSkyscraper,
  multitenant: IconBuildingCommunity,
  rbac: IconShieldLock,
}

export const personalInfo = {
  name: profile.person.firstName,
  lastName: profile.person.lastName,
  role: profile.person.role,
  facts: deriveProfileFacts(profile),
  avatar: avatarUrl(profile, 200),
}

export const contacts = {
  cv: '/cv.pdf',
  linkedin: profile.person.links.linkedin,
  github: profile.person.links.github,
  email: `mailto:${profile.person.email}`,
  x: profile.person.links.x,
}

export const categorizedStack = profile.skills.categories.map((category) => ({
  title: category.title,
  items: profile.skills.items
    .filter((skill) => skill.category === category.id)
    .map((skill) => {
      const icon = skillIcons[skill.id]
      if (!icon) throw new Error(`profile: missing icon for skill "${skill.id}"`)
      return { name: skill.name, icon }
    }),
}))

export const experience = profile.experience.map((item) => ({
  ...item,
  period: formatPeriod(item.start, item.end),
}))

export const education = profile.education.map((item) => ({
  ...item,
  period: formatPeriod(item.start, item.end),
}))

export const projects = profile.projects
