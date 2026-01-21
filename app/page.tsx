"use client";

import { useState } from "react";
import {
  AppShell,
  useView,
  TableViewPanel,
  PropertiesViewPanel,
  EditorViewPanel,
} from "@/components/layout";
import { DataTable } from "@/components/table";
import { PropertiesBoard } from "@/components/properties";
import { EditorLayout } from "@/components/editor";
import type { DatabaseEntry } from "@/lib/types";

export default function Home() {
  const [activeEntry, setActiveEntry] = useState<DatabaseEntry | null>(null);

  return (
    <AppShell activeEntry={activeEntry}>
      <MainContent
        activeEntry={activeEntry}
        onEntrySelect={setActiveEntry}
      />
    </AppShell>
  );
}

interface MainContentProps {
  activeEntry: DatabaseEntry | null;
  onEntrySelect: (entry: DatabaseEntry | null) => void;
}

function MainContent({ activeEntry, onEntrySelect }: MainContentProps) {
  const { openEditor } = useView();

  const handleTableEntrySelect = (entry: DatabaseEntry) => {
    onEntrySelect(entry);
    openEditor(entry.id, "table");
  };

  const handlePropertiesEntrySelect = (entry: DatabaseEntry) => {
    onEntrySelect(entry);
    openEditor(entry.id, "properties");
  };

  return (
    <>
      {/* Table View */}
      <TableViewPanel>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="font-display text-3xl font-bold tracking-tighter text-text-primary">
              Database
            </h1>
          </div>
          <DataTable onEntrySelect={handleTableEntrySelect} />
        </div>
      </TableViewPanel>

      {/* Properties View */}
      <PropertiesViewPanel>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="font-display text-3xl font-bold tracking-tighter text-text-primary">
              Properties Board
            </h1>
          </div>
          <PropertiesBoard onEntrySelect={handlePropertiesEntrySelect} />
        </div>
      </PropertiesViewPanel>

      {/* Editor View */}
      <EditorViewPanel>
        <EditorLayout entry={activeEntry} />
      </EditorViewPanel>
    </>
  );
}
