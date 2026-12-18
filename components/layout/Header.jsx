import '../styles/components-css/Header.css'

export default function Header({ number, title, description }) {
  return (
    <div className="header">
      <p className="label">{number} / LEARN &amp; RIDE</p>
      <h1 className="header-title">{title}</h1>
      <p className="header-description">{description}</p>
    </div>
  )
}
