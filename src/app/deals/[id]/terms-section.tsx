"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Edit2, Trash2, Save, X } from "lucide-react";
import { createTerm, updateTerm, deleteTerm } from "../actions";

interface Term {
  id: string;
  key: string;
  value: string;
  createdAt: Date;
}

interface TermsSectionProps {
  opportunityId: string;
  terms: Term[];
}

export function TermsSection({ opportunityId, terms }: TermsSectionProps) {
  const [isPending, startTransition] = useTransition();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [editKey, setEditKey] = useState("");
  const [editValue, setEditValue] = useState("");
  const [newKey, setNewKey] = useState("");
  const [newValue, setNewValue] = useState("");

  function handleStartEdit(term: Term) {
    setEditingId(term.id);
    setEditKey(term.key);
    setEditValue(term.value);
  }

  function handleCancelEdit() {
    setEditingId(null);
    setEditKey("");
    setEditValue("");
  }

  function handleSaveEdit(termId: string) {
    const formData = new FormData();
    formData.set("key", editKey);
    formData.set("value", editValue);
    formData.set("opportunityId", opportunityId);

    startTransition(async () => {
      await updateTerm(termId, formData);
      setEditingId(null);
      setEditKey("");
      setEditValue("");
    });
  }

  function handleDelete(termId: string) {
    if (!confirm("Are you sure you want to delete this term?")) return;

    startTransition(async () => {
      await deleteTerm(termId, opportunityId);
    });
  }

  function handleAddTerm() {
    const formData = new FormData();
    formData.set("opportunityId", opportunityId);
    formData.set("key", newKey);
    formData.set("value", newValue);

    startTransition(async () => {
      await createTerm(formData);
      setIsAdding(false);
      setNewKey("");
      setNewValue("");
    });
  }

  function handleCancelAdd() {
    setIsAdding(false);
    setNewKey("");
    setNewValue("");
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Terms</CardTitle>
        {!isAdding && (
          <Button size="sm" variant="outline" onClick={() => setIsAdding(true)}>
            <Plus className="h-4 w-4" />
            Add Term
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {terms.length === 0 && !isAdding ? (
          <p className="text-center text-foreground-muted py-4">
            No terms defined for this deal.
          </p>
        ) : (
          <div className="space-y-2">
            {terms.map((term) => (
              <div
                key={term.id}
                className="flex items-center gap-3 py-2 border-b border-border last:border-0"
              >
                {editingId === term.id ? (
                  <>
                    <Input
                      value={editKey}
                      onChange={(e) => setEditKey(e.target.value)}
                      placeholder="Key"
                      className="w-1/3"
                    />
                    <Input
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      placeholder="Value"
                      className="flex-1"
                    />
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleSaveEdit(term.id)}
                      disabled={isPending}
                    >
                      <Save className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={handleCancelEdit}
                      disabled={isPending}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </>
                ) : (
                  <>
                    <span className="font-medium text-foreground w-1/3">
                      {term.key}
                    </span>
                    <span className="text-foreground-muted flex-1">
                      {term.value}
                    </span>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleStartEdit(term)}
                      disabled={isPending}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDelete(term.id)}
                      disabled={isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </>
                )}
              </div>
            ))}

            {/* Add New Term Row */}
            {isAdding && (
              <div className="flex items-center gap-3 py-2 border-t border-border mt-2 pt-4">
                <Input
                  value={newKey}
                  onChange={(e) => setNewKey(e.target.value)}
                  placeholder="Key"
                  className="w-1/3"
                />
                <Input
                  value={newValue}
                  onChange={(e) => setNewValue(e.target.value)}
                  placeholder="Value"
                  className="flex-1"
                />
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleAddTerm}
                  disabled={isPending || !newKey || !newValue}
                >
                  <Save className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleCancelAdd}
                  disabled={isPending}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
