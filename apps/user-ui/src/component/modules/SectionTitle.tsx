import { TitleBorder } from "../icons/TitleBorder";


export default function SectionTitle({title}:{title:string}){
    return (
        <div className="relative">
            <h1 className="md:text-3xl text-xl relative z-10 font-semibold">
                {title}
            </h1>
            <TitleBorder className="absolute top-[46%]" />
        </div>
    )
}