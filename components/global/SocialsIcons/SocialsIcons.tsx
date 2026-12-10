import { FaInstagram, FaTiktok, FaFacebookF } from "react-icons/fa";

interface SocialsIconsProps {
  size: number;
}

// The restaurant is fictional, so these are decoration only: hidden from
// screen readers and not styled as clickable.
const SocialsIcons = ({ size }: SocialsIconsProps) => {
  return (
    <>
      <FaInstagram size={size} aria-hidden="true" />
      <FaTiktok size={size} aria-hidden="true" />
      <FaFacebookF size={size} aria-hidden="true" />
    </>
  );
};

export default SocialsIcons;
