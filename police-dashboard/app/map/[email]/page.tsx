import { MapPage } from "@/components/MapPage";

export default async function Map({ params } : {params : Promise<{email : string}>}) {
  const {email} = await params;

  return <MapPage email={email}/>
}