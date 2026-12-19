"use client";

import * as React from "react";
import Link from "next/link";
import { Code2, ExternalLink, Play } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface OpenApiEndpoint {
  path: string;
  method: string;
  tag: string;
  summary: string;
}

export default function ApiDocsPage() {
  const [endpoints, setEndpoints] = React.useState<OpenApiEndpoint[]>([]);
  const [tryResult, setTryResult] = React.useState<string>("");
  const [activePath, setActivePath] = React.useState<string>("");

  React.useEffect(() => {
    fetch("/api/openapi")
      .then((r) => r.json())
      .then((spec) => {
        const list: OpenApiEndpoint[] = [];
        Object.entries(spec.paths ?? {}).forEach(([path, methods]) => {
          Object.entries(methods as Record<string, { tags?: string[]; summary?: string }>).forEach(
            ([method, meta]) => {
              list.push({
                path,
                method: method.toUpperCase(),
                tag: meta.tags?.[0] ?? "General",
                summary: meta.summary ?? "",
              });
            }
          );
        });
        setEndpoints(list);
      });
  }, []);

  async function tryGet(path: string) {
    setActivePath(path);
    const res = await fetch(path);
    const json = await res.json();
    setTryResult(JSON.stringify(json, null, 2).slice(0, 3500));
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2 text-3xl font-bold tracking-tight">
              <Code2 className="h-7 w-7 text-primary" />
              Shopora API Documentation
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              OpenAPI 3.1 REST specification with standardized{" "}
              <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
                {"{ data, error, meta }"}
              </code>{" "}
              responses.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href="/api/openapi" target="_blank">
              Raw OpenAPI JSON <ExternalLink className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            {endpoints.map((ep, idx) => (
              <Card key={`${ep.method}-${ep.path}-${idx}`}>
                <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          ep.method === "GET"
                            ? "success"
                            : ep.method === "DELETE"
                              ? "destructive"
                              : "default"
                        }
                      >
                        {ep.method}
                      </Badge>
                      <code className="text-sm font-semibold">{ep.path}</code>
                      <Badge variant="outline">{ep.tag}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">{ep.summary}</p>
                  </div>
                  {ep.method === "GET" && !ep.path.includes("{") && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => tryGet(ep.path)}
                    >
                      <Play className="h-3.5 w-3.5 mr-1" /> Try
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="lg:col-span-5">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle className="text-base">
                  Live Response Preview {activePath ? `(${activePath})` : ""}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="max-h-[500px] overflow-auto rounded-xl bg-slate-950 p-4 text-xs text-emerald-300">
                  {tryResult || 'Click "Try" on any public GET endpoint to inspect live JSON.'}
                </pre>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

