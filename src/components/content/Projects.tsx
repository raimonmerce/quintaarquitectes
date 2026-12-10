import { useProjects } from "../../data/useProjects"
import ProjectThumbnail from "../common/ProjectThumbnail";
import TextSpecial from "../common/TextSpecial";
import { useTranslation } from 'react-i18next'
import "./Projects.css"

export default function Projects() {
    const { t } = useTranslation();
    const { projects, status } = useProjects();
    return (
        <>
            <h2 style={{margin: "0.5em"}}><TextSpecial text={t('header.project')}/></h2>
            <div className="project-grid">
                {status === 'loading' && <p>{t('projects.loading')}</p>}
                {status === 'error' && <p role="alert">{t('projects.loadError')}</p>}
                {status === 'ready' && projects.length === 0 && <p>{t('projects.empty')}</p>}
                {projects.map((project) => (
                    <ProjectThumbnail key={project.key} project={project} />
                ))}
            </div>
        </>
    )
}