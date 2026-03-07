import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Edit } from "lucide-react";
import { toast } from "sonner";

const mockStyles = [
  { id: 1, name: "T-Shirt", category: "Casual", active: true },
  { id: 2, name: "Hoodie", category: "Casual", active: true },
  { id: 3, name: "Suit", category: "Formal", active: true },
  { id: 4, name: "Dress", category: "Formal", active: true },
  { id: 5, name: "Saree", category: "Ethnic", active: true },
  { id: 6, name: "Sportswear", category: "Athletic", active: true },
  { id: 7, name: "Jacket", category: "Outerwear", active: true },
  { id: 8, name: "Formal Shirt", category: "Formal", active: false },
];

const categories = ["All", "Casual", "Formal", "Ethnic", "Athletic", "Outerwear"];

const ContentManagement = () => {
  const [filter, setFilter] = useState("All");
  const filtered = filter === "All" ? mockStyles : mockStyles.filter((s) => s.category === filter);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">Content Management</h1>
          <p className="mt-1 text-muted-foreground">Manage clothing styles and categories.</p>
        </div>
        <Button className="gap-2" onClick={() => toast.info("Style editor coming soon")}>
          <Plus className="h-4 w-4" /> Add Style
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <Button key={cat} variant={filter === cat ? "default" : "outline"} size="sm" onClick={() => setFilter(cat)}>
            {cat}
          </Button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {filtered.map((style) => (
          <Card key={style.id} className="border-border">
            <CardContent className="p-4">
              <div className="aspect-square rounded-lg bg-muted mb-3" />
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-foreground">{style.name}</p>
                  <p className="text-xs text-muted-foreground">{style.category}</p>
                </div>
                <Badge variant={style.active ? "outline" : "secondary"}>
                  {style.active ? "Active" : "Hidden"}
                </Badge>
              </div>
              <div className="mt-3 flex gap-2">
                <Button variant="outline" size="sm" className="flex-1 gap-1"><Edit className="h-3 w-3" />Edit</Button>
                <Button variant="outline" size="sm" className="text-destructive"><Trash2 className="h-3 w-3" /></Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default ContentManagement;
