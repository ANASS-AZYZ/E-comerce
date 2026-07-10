import logo from '../assets/storey-logo.svg'

export default function BrandLogo({ className = 'h-8 w-auto', alt = 'Store-y' }) {
  return <img src={logo} alt={alt} className={className} />
}
