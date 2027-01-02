/** Makes with the most ads in Tunisia (January 2027), the first one on top. */
const COMMON_MAKES = [
  'Volkswagen',
  'Peugeot',
  'Renault',
  'Kia',
  'Citroen',
  'Mercedes',
  'Hyundai',
  'Audi',
  'Fiat',
  'Ford',
  'BMW',
  'Toyota'
]

type Make = { value: string; name: string }

/** Options of a make `<select>`: the common ones, then the others from A to Z. */
export default function MakeOptions({ makes }: { makes: Make[] }) {
  const common = COMMON_MAKES.flatMap((name) =>
    makes.filter((make) => make.name === name)
  )
  const others = makes
    .filter((make) => !common.includes(make))
    .sort((a, b) => a.name.localeCompare(b.name))

  return [
    { label: 'Les plus courantes', list: common },
    { label: 'Autres marques', list: others }
  ].map(
    ({ label, list }) =>
      list.length > 0 && (
        <optgroup key={label} label={label}>
          {list.map(({ value, name }) => (
            <option key={value} value={value} translate='no'>
              {name}
            </option>
          ))}
        </optgroup>
      )
  )
}
