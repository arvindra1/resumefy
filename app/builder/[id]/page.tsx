import { ResumeBuilderClient } from "./builder-client";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function BuilderPage(props: PageProps) {
  const { id } = await props.params;
  return <ResumeBuilderClient id={id} />;
}
