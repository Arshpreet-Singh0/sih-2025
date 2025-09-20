"use client";
import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

type PassData = {
  id: number;
  touristID: string;
  tripHash: string;
  ipfsCID: string;
  fileName: string;
  status: string;
  userId: number;
};

type TouristDetails = {
  name: string;
  startDate: string;
  endDate: string;
  image?: string; // optional image url
};

export default function TouristVerification({ touristId }: { touristId: string }) {
  const [data, setData] = useState<{ pass?: PassData; deatails?: TouristDetails } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`https://web3.promptiva.in/api/tourist/${touristId}/verify`);
        const json = await res.json();
        console.log(json);
        
        setData(json);
      } catch (err) {
        console.error("Error fetching tourist data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [touristId]);

  if (loading) {
    return <p className="text-center text-gray-500">Checking verification...</p>;
  }

  if (data?.message === "no pass exist") {
    return (
      <Card className="w-full max-w-md mx-auto shadow-xl border border-red-200">
        <CardHeader>
          <CardTitle className="text-red-600">❌ No Pass Found</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600">This tourist ID does not have an active pass.</p>
        </CardContent>
      </Card>
    );
  }

  if (data?.pass && data?.deatails) {
    const { pass, deatails } = data;

    return (
      <Card className="w-full max-w-lg mx-auto shadow-xl rounded-2xl p-4">
        <CardHeader className="flex flex-col items-center">
          <Avatar className="h-20 w-20 mb-3">
            <AvatarImage src={deatails.image || `https://api.dicebear.com/7.x/initials/svg?seed=${deatails.name}`} />
            <AvatarFallback>{deatails.name[0]}</AvatarFallback>
          </Avatar>
          <CardTitle className="text-xl font-bold">{deatails.name}</CardTitle>
          <p className="text-sm text-gray-500">{pass.touristID}</p>
        </CardHeader>

        <CardContent className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="font-medium">Trip Dates:</span>
            <span>{deatails.startDate} → {deatails.endDate}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="font-medium">Status:</span>
            <span className={pass.status === "active" ? "text-green-600" : "text-red-600"}>
              {pass.status.toUpperCase()}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="font-medium">Trip Hash:</span>
            <span className="truncate max-w-[200px]">{pass.tripHash}</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return null;
}
