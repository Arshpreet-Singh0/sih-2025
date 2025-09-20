import TouristVerification from "@/components/Verification";
import Verification from "@/components/Verification";

export default async function Page({params} : {params : Promise<{id : string}>}){
    const { id } = await params;

    return (
        <TouristVerification touristId={id}/>
    )
}