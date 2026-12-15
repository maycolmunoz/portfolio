import profileData from './profile.json'
import { deriveSiteMeta, validateProfile, type Profile } from './model'

export const profile: Profile = profileData
validateProfile(profile)

export const site = deriveSiteMeta(profile)
