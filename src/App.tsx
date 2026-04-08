/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Image as ImageIcon, Layout, Newspaper, Send, Loader2, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import { generateBrandAssets, BrandImage } from "./services/geminiService";

export default function App() {
  const [description, setDescription] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [assets, setAssets] = useState<BrandImage[]>([]);

  const handleGenerate = async () => {
    if (!description.trim()) {
      toast.error("Please describe your product first!");
      return;
    }

    setIsGenerating(true);
    setAssets([]);
    try {
      const results = await generateBrandAssets(description);
      setAssets(results);
      toast.success("Brand assets generated successfully!");
    } catch (error) {
      console.error(error);
      toast.error("Failed to generate brand assets. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadImage = (url: string, filename: string) => {
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-zinc-50 p-4 md:p-8 lg:p-12">
      <Toaster position="top-center" />
      
      <main className="max-w-6xl mx-auto space-y-12">
        {/* Header */}
        <header className="text-center space-y-4">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-block bg-brand-yellow px-4 py-1 brutal-border font-display text-xl uppercase tracking-wider"
          >
            Brand Builder AI
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="text-6xl md:text-8xl font-display uppercase leading-none tracking-tighter"
          >
            Imagine Your <span className="text-brand-blue">Product</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-zinc-600 max-w-2xl mx-auto italic"
          >
            Describe your product and see it come to life across billboards, newspapers, and social media.
          </motion.p>
        </header>

        {/* Input Section */}
        <section className="max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col md:flex-row gap-4 p-6 bg-white brutal-border"
          >
            <div className="flex-1 space-y-2">
              <label htmlFor="product-desc" className="text-xs font-bold uppercase tracking-widest text-zinc-400">
                Product Description
              </label>
              <Input
                id="product-desc"
                placeholder="e.g. A neon-green electric unicycle with glowing wheels..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="border-2 border-zinc-200 focus:border-black transition-colors h-12 text-lg"
                onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
              />
            </div>
            <Button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="h-12 px-8 brutal-button text-black font-bold uppercase tracking-widest self-end"
            >
              {isGenerating ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  Generate <Send className="ml-2 w-4 h-4" />
                </>
              )}
            </Button>
          </motion.div>
        </section>

        {/* Results Section */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <AnimatePresence mode="popLayout">
            {isGenerating ? (
              [1, 2, 3].map((i) => (
                <motion.div
                  key={`skeleton-${i}`}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="space-y-4"
                >
                  <Skeleton className="aspect-square w-full brutal-border bg-zinc-200" />
                  <div className="space-y-2">
                    <Skeleton className="h-6 w-1/2 bg-zinc-200" />
                    <Skeleton className="h-4 w-full bg-zinc-200" />
                  </div>
                </motion.div>
              ))
            ) : assets.length > 0 ? (
              assets.map((asset, index) => (
                <motion.div
                  key={asset.medium}
                  initial={{ opacity: 0, y: 30, rotate: index % 2 === 0 ? -2 : 2 }}
                  animate={{ opacity: 1, y: 0, rotate: 0 }}
                  transition={{ delay: index * 0.1, type: "spring", stiffness: 100 }}
                  className="group"
                >
                  <Card className="overflow-hidden brutal-border bg-white hover:-translate-y-2 transition-transform duration-300">
                    <div className="relative aspect-square overflow-hidden bg-zinc-100">
                      <img
                        src={asset.url}
                        alt={asset.medium}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                        <Button
                          variant="secondary"
                          size="icon"
                          onClick={() => downloadImage(asset.url, `brand-${asset.medium.toLowerCase()}.png`)}
                          className="rounded-full bg-white hover:bg-brand-yellow text-black"
                        >
                          <Download className="w-5 h-5" />
                        </Button>
                      </div>
                      <div className="absolute top-4 left-4">
                        <div className="bg-brand-pink text-white px-3 py-1 text-xs font-bold uppercase tracking-widest brutal-border shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                          {asset.medium === "Billboard" && <Layout className="inline-block w-3 h-3 mr-1" />}
                          {asset.medium === "Newspaper" && <Newspaper className="inline-block w-3 h-3 mr-1" />}
                          {asset.medium === "Social" && <ImageIcon className="inline-block w-3 h-3 mr-1" />}
                          {asset.medium}
                        </div>
                      </div>
                    </div>
                    <CardContent className="p-6 space-y-4">
                      <h3 className="font-display text-2xl uppercase tracking-tight">
                        {asset.medium} <span className="text-brand-orange">Mockup</span>
                      </h3>
                      <p className="text-sm text-zinc-500 line-clamp-3 italic">
                        "{asset.prompt}"
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))
            ) : !isGenerating && (
              <div className="col-span-full py-20 text-center space-y-6">
                <div className="inline-block p-6 rounded-full bg-zinc-100 animate-bounce">
                  <Sparkles className="w-12 h-12 text-zinc-300" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-3xl font-display uppercase">Ready to build?</h2>
                  <p className="text-zinc-500 italic">Enter a product description above to start your brand journey.</p>
                </div>
              </div>
            )}
          </AnimatePresence>
        </section>
      </main>

      {/* Footer Decoration */}
      <footer className="mt-20 py-12 border-t-4 border-black bg-brand-blue text-white overflow-hidden">
        <div className="flex whitespace-nowrap animate-marquee">
          {[1, 2, 3, 4, 5].map((i) => (
            <span key={i} className="text-4xl font-display uppercase mx-8">
              Playful • Energetic • Consistent • No People • Nano-Banana • Playful • Energetic • Consistent • No People • Nano-Banana •
            </span>
          ))}
        </div>
      </footer>
    </div>
  );
}

