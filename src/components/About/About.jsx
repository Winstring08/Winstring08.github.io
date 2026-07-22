import { useContent } from '../../hooks/useContent.js';
import { Chip } from '../ui/Chip.jsx';
import styles from './About.module.css';

export function About() {
  const { profile } = useContent();
  return (
    <>
      <p className={`${styles.lead} type-body-lg`}>{profile.about}</p>
      <div className={styles.interests}>
        {profile.interests.map((it) => <Chip key={it}>{it}</Chip>)}
      </div>
    </>
  );
}
