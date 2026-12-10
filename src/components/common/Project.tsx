import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import ButtonDefault from "../common/ButtonDefault";
import assets from "../../assets/assets";
import ImageThumbnail from "./ImageThumbnail";
import { useProjects } from "../../data/useProjects";
import "./Project.css"

type ProjectProps = {
    id: string;
}

export default function Project({id}: ProjectProps) {
    const { projects, status } = useProjects();
    const project = projects.find((item) => item.key === id);
    const { t } = useTranslation();
    const navigate = useNavigate();

    const handleClick = () => {
        navigate('/quintaarquitectes/projects')
    };

    if (status === 'loading') return <p>{t('projects.loading')}</p>;
    if (status === 'error') return <p role="alert">{t('projects.loadError')}</p>;
    if (!project) return <p>{t('projects.notFound')}</p>;

    return (
        <div className={"project-container"}>
            <div className={""}>
            <ButtonDefault
                onClick={handleClick}
                svgPath={assets.svg.backSVG}
                text={t('header.back')}
            />
            <h1>{project.name}</h1>
            <h2>{t("common.location")} {project.location}</h2>
            <h2>{t("common.date")} {project.date}</h2>
            <h2>{t("common.type")} {t(`projectTypes.${project.type}`)}</h2>
            <h2>{t("common.state")} {t(`projectStates.${project.state}`)}</h2>
            <p>{project.description}</p>
            </div>
            {project.images.map((img) => (
                <ImageThumbnail key={img} src={img} text={project.name} />
            ))}
        </div>
    )
}