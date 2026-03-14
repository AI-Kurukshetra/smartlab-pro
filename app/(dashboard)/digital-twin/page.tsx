"use client";
import { GenericCrudPage } from "@/components/domain/generic-crud-page";
export default function DigitalTwinPage(){return <GenericCrudPage title="Digital Twin" subtitle="Simulation scenarios for laboratory throughput." endpoint="/api/v1/digital-twin" fields={[{name:"name",label:"Simulation Name",required:true},{name:"notes",label:"Scenario"}]}/>;}
