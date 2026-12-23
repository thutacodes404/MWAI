import config from "@payload-config";
import "@payloadcms/next/css";
import "./admin-theme.css";
import "../(site)/globals.css";
import type { ServerFunctionClient } from "payload";
import { handleServerFunctions, RootLayout } from "@payloadcms/next/layouts";
import { notFound } from "next/navigation";
import React from "react";
import { importMap } from "./admin/importMap.js";

type Args = {
  children: React.ReactNode;
};

const serverFunction: ServerFunctionClient = async function (args) {
  "use server";
  return handleServerFunctions({
    ...args,
    config,
    importMap
  });
};

const PayloadLayout = ({ children }: Args) => {
  if (process.env.NODE_ENV === "production" && process.env.CMS_ADMIN_ENABLED !== "true") {
    notFound();
  }

  return (
    <RootLayout config={config} importMap={importMap} serverFunction={serverFunction}>
      {children}
    </RootLayout>
  );
};

export default PayloadLayout;
