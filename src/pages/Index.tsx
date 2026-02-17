import { useState } from "react";
import { FoodImageCapture } from "@/components/FoodImageCapture";
import { FoodSearchBar } from "@/components/FoodSearchBar";
import { FoodAnalysis } from "@/types/food";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useRewardedAd } from "@/hooks/useRewardedAd";
import { CarbLevelBadge } from "@/components/CarbLevelBadge";
import { SugarLevelBadge } from "@/components/SugarLevelBadge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";
import logoImage from "@/assets/logo.png";
export default function Index() {
  const {
    toast
  } = useToast();
  const { loading: adLoading, waitForAdLoad, showRewardAd } = useRewardedAd();
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [analysis, setAnalysis] = useState<FoodAnalysis | null>(null);
  const handleImageCapture = async (imageBase64: string) => {
    setCapturedImage(imageBase64);
    setIsAnalyzing(true);

    try {
      // 카메라 뷰가 닫힐 때까지 잠시 대기 + 광고 로드 대기 후 광고 표시
      const adPromise = new Promise<void>(async (resolve) => {
        // 카메라 뷰 닫힘 대기
        await new Promise((r) => setTimeout(r, 800));
        // 광고가 아직 로드 안 됐으면 최대 5초 대기
        await waitForAdLoad(5000);
        showRewardAd({ onDismiss: () => resolve() });
        // 광고가 안 뜰 경우 대비 타임아웃
        setTimeout(resolve, 30000);
      });

      const analysisPromise = supabase.functions.invoke("analyze-food", {
        body: { imageBase64 }
      });

      const [, response] = await Promise.all([adPromise, analysisPromise]);

      if (response.error) {
        throw new Error(response.error.message);
      }
      const data = response.data;
      if (data.error) {
        throw new Error(data.error);
      }

      setAnalysis({
        food_name: data.food_name,
        description: data.description,
        carbohydrate_amount: Number(data.carbohydrate_amount),
        sugar_amount: Number(data.sugar_amount),
        carb_level: data.carb_level,
        sugar_level: data.sugar_level
      });
    } catch (error) {
      console.error("Analysis error:", error);
      toast({
        title: "분석 실패",
        description: error instanceof Error ? error.message : "음식 분석에 실패했습니다.",
        variant: "destructive"
      });
      handleClear();
    } finally {
      setIsAnalyzing(false);
    }
  };
  const handleSearchByName = async (foodName: string) => {
    setIsSearching(true);
    setCapturedImage(null);
    setAnalysis(null);

    try {
      const adPromise = new Promise<void>(async (resolve) => {
        await waitForAdLoad(5000);
        showRewardAd({ onDismiss: () => resolve() });
        setTimeout(resolve, 30000);
      });

      const searchPromise = supabase.functions.invoke("analyze-food", {
        body: { foodName }
      });

      const [, response] = await Promise.all([adPromise, searchPromise]);

      if (response.error) {
        throw new Error(response.error.message);
      }
      const data = response.data;
      if (data.error) {
        throw new Error(data.error);
      }

      setAnalysis({
        food_name: data.food_name,
        description: data.description,
        carbohydrate_amount: Number(data.carbohydrate_amount),
        sugar_amount: Number(data.sugar_amount),
        carb_level: data.carb_level,
        sugar_level: data.sugar_level
      });
    } catch (error) {
      console.error("Search error:", error);
      toast({
        title: "검색 실패",
        description: error instanceof Error ? error.message : "음식 검색에 실패했습니다.",
        variant: "destructive"
      });
    } finally {
      setIsSearching(false);
    }
  };

  const handleClear = () => {
    setCapturedImage(null);
    setAnalysis(null);
  };
  return <div className="min-h-screen bg-background flex flex-col">
      {!analysis && <header className="pt-12 pb-4 px-6 text-center">
          <img src={logoImage} alt="탄수화물 스캐너" className="w-20 h-20 mx-auto mb-4" />
          <h1 className="font-bold text-foreground text-xl">탄수화물 스캐너</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            음식 사진으로 탄수화물을 확인하세요
          </p>
        </header>}

      <main className="flex-1 container max-w-md px-4 py-0 flex flex-col gap-6">
        {analysis ? <div className="flex flex-col gap-6 animate-fade-in">
            {capturedImage && <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden shadow-lg">
              <img src={capturedImage} alt={analysis.food_name} className="w-full h-full object-cover" />
            </div>}

            <Card className="rounded-2xl shadow-md border-0 bg-card">
              <CardContent className="p-6">
                <h2 className="text-xl font-bold text-foreground mb-2 text-center">
                  {analysis.food_name}
                </h2>
                <p className="text-muted-foreground text-sm mb-6 leading-relaxed text-center max-w-[20ch] mx-auto">
                  {analysis.description}
                </p>

                <div className="flex items-center justify-center">
                  <div className="flex-1 flex flex-col items-center gap-1">
                    <CarbLevelBadge level={analysis.carb_level} />
                    <span className="text-2xl font-bold text-foreground">
                      {analysis.carbohydrate_amount}g
                    </span>
                    <span className="text-xs text-muted-foreground">탄수화물</span>
                  </div>
                  <div className="w-px h-16 bg-border" />
                  <div className="flex-1 flex flex-col items-center gap-1">
                    <SugarLevelBadge level={analysis.sugar_level} />
                    <span className="text-2xl font-bold text-foreground">
                      {analysis.sugar_amount}g
                    </span>
                    <span className="text-xs text-muted-foreground">당 함량</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Button size="lg" className="w-full rounded-xl h-12 bg-yellow-400 hover:bg-yellow-500 text-black font-semibold" onClick={handleClear}>
              {capturedImage ? "다시 촬영하기" : "다시 검색하기"}
            </Button>
          </div> : <>
            <FoodImageCapture onImageCapture={handleImageCapture} capturedImage={capturedImage} onClear={handleClear} isAnalyzing={isAnalyzing} />
            <FoodSearchBar onSearch={handleSearchByName} isSearching={isSearching} />
          </>}
      </main>

      <footer className="pb-4 text-center">
        <p className="text-xs text-muted-foreground">
          탄수화물 스캐너
        </p>
      </footer>
    </div>;
}