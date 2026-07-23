import { useContent } from '../../hooks/useContent.js';
import { CareerDetail } from './CareerDetail.jsx';
import styles from './Career.module.css';

// 학력은 About으로 옮겼다 — 분량이 2행뿐이라 Career 상세 카드 아래에서는 겉돌았다.
export function Career() {
  const { career } = useContent();

  return (
    <div className={styles.wrap}>
      {career.map((item) => (
        <CareerDetail key={item.org} item={item} />
      ))}
    </div>
  );
}
