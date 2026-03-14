"use client";
import { GenericCrudPage } from "@/components/domain/generic-crud-page";
export default function VisualizationsPage(){return <GenericCrudPage title="Advanced Visualizations" subtitle="Interactive visualization profiles and saved views." endpoint="/api/v1/visualizations" fields={[{name:"name",label:"View Name",required:true},{name:"notes",label:"Description"}]}/>;}
