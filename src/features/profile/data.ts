import profileData from './profile.json' with { type: 'json' }
import { deriveSiteMeta, validateProfile, type Profile } from './model.ts'

export const profile: Profile = profileData
validateProfile(profile)

export const site = deriveSiteMeta(profile)
