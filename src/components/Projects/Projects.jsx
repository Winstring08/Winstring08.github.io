import { useContent } from '../../hooks/useContent.js';
import { ProjectDetail } from './ProjectDetail.jsx';
import styles from './Projects.module.css';

export function Projects() {
  const { projects } = useContent();
  return (
    <div className={styles.list}>
      {projects.map((p) => <ProjectDetail key={p.title} project={p} />)}
    </div>
  );
}
