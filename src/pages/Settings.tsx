"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Header from "@/components/layout/header";
import { getAllCategories, saveUserData, getUserData } from "@/lib/storage";
import { Category, UserData } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Trash2 } from "lucide-react";
import { HexColorPicker } from "react-colorful";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { generateId } from "@/lib/utils";

export default function SettingsPage() {
  const [userData, setUserData] = useState<UserData>(getUserData());
  const [categories, setCategories] = useState<Category[]>([]);

  // Form state for new category
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryType, setNewCategoryType] = useState<"income" | "expense">("expense");
  const [newCategoryColor, setNewCategoryColor] = useState("#4CAF50");

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = () => {
    setCategories(getAllCategories());
  };

  const addNewCategory = () => {
    if (!newCategoryName.trim()) return;

    const newCategory: Category = {
      id: `cat_${generateId()}`,
      name: newCategoryName.trim(),
      type: newCategoryType,
      color: newCategoryColor
    };

    const updatedUserData = { ...userData };
    updatedUserData.categories.push(newCategory);

    saveUserData(updatedUserData);
    setUserData(updatedUserData);
    loadCategories();

    // Reset form
    setNewCategoryName("");
    setNewCategoryType("expense");
    setNewCategoryColor(newCategoryType === "expense" ? "#F44336" : "#4CAF50");
  };

  const deleteCategory = (id: string) => {
    // Check if category is being used
    const isUsed = userData.transactions.some(t => t.categoryId === id);
    
    if (isUsed) {
      alert("Cannot delete this category as it's being used by one or more transactions.");
      return;
    }

    // Confirm deletion
    if (confirm("Are you sure you want to delete this category?")) {
      const updatedUserData = { ...userData };
      updatedUserData.categories = updatedUserData.categories.filter(
        (cat) => cat.id !== id
      );

      saveUserData(updatedUserData);
      setUserData(updatedUserData);
      loadCategories();
    }
  };

  const resetAllData = () => {
    if (confirm("Are you sure you want to reset all data? This action cannot be undone.")) {
      localStorage.removeItem("paytrack_user_data");
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container px-4 py-8 md:px-8 md:py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground">
            Manage your categories and application preferences
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          {/* Categories Management */}
          <Card>
            <CardHeader>
              <CardTitle>Categories</CardTitle>
              <CardDescription>
                Create and manage income and expense categories
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Add new category form */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Add New Category</h3>
                <div className="grid gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="categoryName">Category Name</Label>
                    <Input
                      id="categoryName"
                      placeholder="e.g., Groceries"
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="categoryType">Type</Label>
                    <Select
                      value={newCategoryType}
                      onValueChange={(value: "income" | "expense") => {
                        setNewCategoryType(value);
                        // Set default color based on type
                        setNewCategoryColor(value === "income" ? "#4CAF50" : "#F44336");
                      }}
                    >
                      <SelectTrigger id="categoryType">
                        <SelectValue placeholder="Select Type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="income">Income</SelectItem>
                        <SelectItem value="expense">Expense</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label>Color</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-full justify-start text-left font-normal"
                        >
                          <div
                            className="h-4 w-4 rounded-full mr-2"
                            style={{ backgroundColor: newCategoryColor }}
                          />
                          {newCategoryColor}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-3">
                        <HexColorPicker
                          color={newCategoryColor}
                          onChange={setNewCategoryColor}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                  <Button onClick={addNewCategory}>Add Category</Button>
                </div>
              </div>

              {/* Existing categories */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Income Categories</h3>
                <div className="space-y-2">
                  {categories
                    .filter((cat) => cat.type === "income")
                    .map((category) => (
                      <div
                        key={category.id}
                        className="flex items-center justify-between p-2 rounded-md border"
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className="h-3 w-3 rounded-full"
                            style={{ backgroundColor: category.color }}
                          />
                          <span>{category.name}</span>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteCategory(category.id)}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    ))}
                </div>

                <h3 className="text-lg font-medium">Expense Categories</h3>
                <div className="space-y-2">
                  {categories
                    .filter((cat) => cat.type === "expense")
                    .map((category) => (
                      <div
                        key={category.id}
                        className="flex items-center justify-between p-2 rounded-md border"
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className="h-3 w-3 rounded-full"
                            style={{ backgroundColor: category.color }}
                          />
                          <span>{category.name}</span>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteCategory(category.id)}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Data Management */}
          <Card>
            <CardHeader>
              <CardTitle>Data Management</CardTitle>
              <CardDescription>
                Manage your application data
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h3 className="text-lg font-medium">Data Summary</h3>
                <p className="text-muted-foreground">
                  {userData.transactions.length} Transactions recorded
                </p>
                <p className="text-muted-foreground">
                  {userData.categories.length} Categories configured
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-medium">Reset Data</h3>
                <p className="text-sm text-muted-foreground">
                  This will delete all your transactions and reset categories to default.
                  This action cannot be undone.
                </p>
              </div>
            </CardContent>
            <CardFooter>
              <Button variant="destructive" onClick={resetAllData}>
                Reset All Data
              </Button>
            </CardFooter>
          </Card>
        </div>
      </main>
    </div>
  );
}