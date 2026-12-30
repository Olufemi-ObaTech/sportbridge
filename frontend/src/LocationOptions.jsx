import { CITY_GROUPS, COUNTRY_GROUPS } from './lib/features'

export function CountryOptions({ includeOther = false }) {
  return (
    <>
      {COUNTRY_GROUPS.map(({ name, options }) => (
        <optgroup key={name} label={name}>
          {options.map((country) => <option key={country} value={country}>{country}</option>)}
        </optgroup>
      ))}
      {includeOther && <option value="Other">Other (type below)</option>}
    </>
  )
}

export function CityOptions() {
  return (
    <>
      {CITY_GROUPS.map(({ name, options }) => (
        <optgroup key={name} label={name}>
          {options.map((city) => <option key={city} value={city}>{city}</option>)}
        </optgroup>
      ))}
    </>
  )
}
