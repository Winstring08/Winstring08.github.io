import React from 'react';
import { projects } from '../../data/projects.js';
import { Section } from '../ui/Section.jsx';
import { ProjectCard } from './ProjectCard.jsx';
import styles from './Projects.module.css';

export function Projects() {
  return (
    <Section id="projects" title="Projects" alt>
      <div className={styles.grid}>
        {projects.map((p) => <ProjectCard key={p.title} project={p} />)}
      </div>
    </Section>
  );
}
