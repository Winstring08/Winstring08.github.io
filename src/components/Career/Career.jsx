import { useTranslation } from 'react-i18next';
import { useContent } from '../../hooks/useContent.js';
import { Education } from '../Education/Education.jsx';
import { CareerDetail } from './CareerDetail.jsx';
import styles from './Career.module.css';

export function Career() {
  const { t } = useTranslation();
  const { career } = useContent();

  return (
    <div className={styles.wrap}>
      {career.map((item) => (
        <CareerDetail key={item.org} item={item} />
      ))}

      <section className={styles.education}>
        <h3 className={`${styles.educationTitle} type-label-md`}>{t('block.education')}</h3>
        <Education />
      </section>
    </div>
  );
}
