'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Label } from '@radix-ui/react-label';
import { Input } from '@/components/ui/input';
import { DialogClose, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ArrowRight, X } from 'lucide-react';
import instance from '@/helper/interceptor';
import { ApiHelper } from '@/helper/api-request';

const POPULAR_QUERIES = ["پژو", "پراید", "سمند"];
const POPULAR_BRAND_HINTS = ["پژو", "سایپا", "ایران", "پراید", "سمند"];

function isPopularBrand(name: string) {
  return POPULAR_BRAND_HINTS.some((hint) => name.includes(hint));
}

export default function OpenSheet({inputValue,setInputValue,openModal,setOpenModal,moveToInspectionMethod,initialBrandId,initialBrandName}:any) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [brands,setBrands] = useState([]);
  const [carGroups,setCarGroups] = useState([]);
  const [showGroup,setShowGroups] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [groupsLoading, setGroupsLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const presetApplied = useRef(false);
  const searchTimer = useRef<number | null>(null);

  const getAllData = useCallback((e:any) => {
    setSearching(Boolean(String(e || "").trim()));
                   instance.get(ApiHelper.get("GetAllData") + "?terms=" + e)
      .then((res: any) => {


        setBrands(res?.Results.filter((item:any) => item.IsCarBrand == 1));
        if (e) {
          setCarGroups(res?.Results.filter((item:any) => item.IsCarBrand == 0));
        }
      })
      .catch((err: any) => {
        console.error("Error fetching data:", err);
      })
      .finally(() => {
        setSearching(false);
      });

            }, []);

  const onSearchChange = (value: string) => {
    setSearchTerm(value);
    if (!value.trim()) {
      setShowGroups(false);
      setCarGroups([]);
    }
    if (searchTimer.current) window.clearTimeout(searchTimer.current);
    searchTimer.current = window.setTimeout(() => {
      getAllData(value);
    }, 220);
  };

  const runPopularSearch = (term: string) => {
    setSearchTerm(term);
    setShowGroups(false);
    getAllData(term);
  };

  const resetSheet = useCallback(() => {
    setShowGroups(false);
    setSearchTerm("");
    getAllData("");
  }, [getAllData]);
          
            useEffect(() => {
              getAllData("");

            }, [getAllData])

  useEffect(() => {
    if (!openModal) {
      resetSheet();
    }
  }, [openModal, resetSheet]);

  const getGroupById = (id:any) => {
    if (!id) return;
    setGroupsLoading(true);
     instance.get(ApiHelper.get("GetCarGroupWithBrandId") + "?CarBrandId=" + id)
      .then((res: any) => {
        setCarGroups(res?.CarGroups ?? []);
      })
      .catch((err: any) => {
        console.error("Error fetching data:", err);
      })
      .finally(() => {
        setGroupsLoading(false);
      });

  }

  useEffect(() => {
    if (!openModal) {
      presetApplied.current = false;
      return;
    }
    if (presetApplied.current) return;

    if (initialBrandId) {
      presetApplied.current = true;
      setSearchTerm("");
      setShowGroups(true);
      getGroupById(initialBrandId);
      return;
    }

    if (initialBrandName && brands.length) {
      const wanted = String(initialBrandName).trim();
      const match = (brands as Array<{ Id?: number; Name?: string }>).find(
        (item) =>
          String(item.Name || "").trim() === wanted ||
          String(item.Name || "").includes(wanted),
      );
      if (match?.Id) {
        presetApplied.current = true;
        setSearchTerm("");
        setShowGroups(true);
        getGroupById(match.Id);
      }
    }
  }, [openModal, initialBrandId, initialBrandName, brands]);

  const backToBrands = () => {
    if (searchTimer.current) window.clearTimeout(searchTimer.current);
    setShowGroups(false);
    setSearchTerm("");
    setCarGroups([]);
    getAllData("");
  };

  return (
<DialogContent showCloseButton={false} className="fixed top-1/2 left-1/2 z-[200] -translate-x-1/2 -translate-y-1/2 flex !flex-col !gap-0 w-[calc(100%-2rem)] max-w-lg h-[min(90dvh,800px)] max-h-[90dvh] overflow-hidden p-0 border border-[#DFDFDF] rounded-2xl bg-white font-IranSans shadow-lg">
            <DialogHeader className="shrink-0 space-y-0 bg-white border-b border-[#EFEEF0] p-0 text-center">
              <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 px-3 py-3 min-h-14">
                <div className="flex justify-start min-w-0">
                  {(showGroup || Boolean(searchTerm.trim())) && (
                    <button
                      type="button"
                      onClick={backToBrands}
                      className="inline-flex max-w-full items-center gap-1 rounded-full border border-[#416CEA]/30 bg-[#416CEA]/10 px-2.5 py-1.5 text-[11px] sm:text-xs font-semibold text-[#416CEA] shadow-sm transition-all hover:bg-[#416CEA] hover:text-white hover:shadow-md active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#416CEA]/40"
                    >
                      <ArrowRight size={14} strokeWidth={2.5} className="shrink-0" />
                      <span className="truncate">بازگشت به برند</span>
                    </button>
                  )}
                </div>
                <DialogTitle className="text-sm sm:text-base text-[#101117] font-bold whitespace-nowrap px-1">
                  انتخاب خودرو
                </DialogTitle>
                <div className="flex justify-end">
                  <DialogClose className="rounded-full p-1 text-[#101117] opacity-80 transition-opacity hover:opacity-100 focus:outline-none">
                    <X size={28} strokeWidth={2.25} />
                    <span className="sr-only">بستن</span>
                  </DialogClose>
                </div>
              </div>
            </DialogHeader>
            <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-4 pb-6">
            <div className="mb-2">
                                    <Label className="text-sm font-light text-[#101117] ">نام خودرو</Label>
                                    <Input  value={searchTerm} onChange={(e:any) => {
                                      onSearchChange(e.target.value);
                                    }}              placeholder="جستجوی لحظه‌ای نام خودرو" className="items-center !py-4 border border-[#DFDFDF] rounded-full text-[#55565A] placeholder:text-[#C5C9D3] text-base mt-2 mb-4"/>
            </div>
            {!searchTerm && !showGroup ? (
              <div className="mb-4">
                <p className="mb-2 text-xs font-bold text-[#6B6C70]">پرتکرارها</p>
                <div className="flex flex-wrap gap-2">
                  {POPULAR_QUERIES.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => runPopularSearch(term)}
                      className="rounded-full bg-[#EEF2FD] px-3 py-1.5 text-sm font-bold text-[#1E3A8A]"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
            {searching ? (
              <p className="mb-3 text-xs text-[#6B6C70]">در حال جستجو...</p>
            ) : null}
            {searchTerm ? (
              // Show both brands and carGroups when searching
              <div className='w-full'>
                {!searching && brands.length === 0 && carGroups.length === 0 ? (
                  <p className="py-6 text-center text-sm text-[#55565A]">چیزی با این نام پیدا نشد. نام را کوتاه‌تر بنویسید.</p>
                ) : null}
                {brands?.map((item:any) => (
                  <div key={`brand-${item.Id}`} className="flex w-full items-center my-4 border-b border-[#CFCFD0] py-2" onClick={() => {
                    setSearchTerm("");
                    setShowGroups(true);
                    getGroupById(item.Id);
                  }}>
                     <Image width={25} height={25} src={"https://api.carmacheck.com/" + item.ImagePath} alt={item.Name}/>
                  <span className='mx-2'>{item.Name}</span>
                  <span className='text-xs text-gray-500 mr-auto'>برند</span>
                  </div>
                ))}
                {carGroups?.map((item:any) => (
                  <div key={`group-${item.Id}`} className="flex w-full items-center my-4 border-b border-[#CFCFD0] py-2" onClick={() => {
                    setInputValue({name: item.Name,value:item.Id});
                    // فراخوانی مستقیم moveToInspectionMethod با carGroupId
                    if (moveToInspectionMethod) {
                      moveToInspectionMethod(item.Id);
                    }
                  }}>
                     <Image width={25} height={25} src={"https://api.carmacheck.com/" + item.ImagePath} alt={item.Name}/>
                  <span className='mx-2'>{item.Name}</span>
                  <span className='text-xs text-gray-500 mr-auto'>گروه خودرو</span>
                  </div>
                ))}
              </div>
            ) : !showGroup ? (
              // Default behavior: show brands first, popular names above the rest
              <div className='w-full'>
                {[...brands].sort((a: any, b: any) => Number(isPopularBrand(String(b.Name || ""))) - Number(isPopularBrand(String(a.Name || "")))).map((item:any, index: number, list: any[]) => {
                  const popular = isPopularBrand(String(item.Name || ""));
                  const prevPopular = index > 0 && isPopularBrand(String(list[index - 1]?.Name || ""));
                  return (
                    <div key={item.Id ?? item.id}>
                      {popular && index === 0 ? (
                        <p className="mb-1 text-xs font-bold text-[#6B6C70]">برندهای پرتکرار</p>
                      ) : null}
                      {!popular && prevPopular ? (
                        <p className="mb-1 mt-4 text-xs font-bold text-[#6B6C70]">همه برندها</p>
                      ) : null}
                      <div className="flex w-full items-center my-4 border-b border-[#CFCFD0] py-2" onClick={() => {
                        setShowGroups(true);
                        getGroupById(item.Id);
                      } }>
                         <Image width={25} height={25} src={"https://api.carmacheck.com/" + item.ImagePath} alt={item.Name}/>
                      <span className='mx-2'>{item.Name}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              // Show carGroups when a brand is selected
              <div className='w-full'>
                {groupsLoading ? (
                  <p className="py-8 text-center text-sm text-[#55565A]">در حال بارگذاری مدل‌ها...</p>
                ) : null}
                {!groupsLoading && carGroups?.length === 0 ? (
                  <p className="py-8 text-center text-sm text-[#55565A]">مدلی برای این برند پیدا نشد.</p>
                ) : null}
                {carGroups?.map((item:any) => (
                  <div key={item.id ?? item.Id} className="flex w-full items-center my-4 border-b border-[#CFCFD0] py-2" onClick={() => {
                    setInputValue({name: item.Name,value:item.Id});
                    // فراخوانی مستقیم moveToInspectionMethod با carGroupId
                    if (moveToInspectionMethod) {
                      moveToInspectionMethod(item.Id);
                    }
                  }}>
                     <Image width={25} height={25} src={"https://api.carmacheck.com/" + item.ImagePath} alt={item.Name}/>
                  <span className='mx-2'>{item.Name}</span>
                  </div>
                ))}
              </div>
            )}
           
     
    
    
            </div>
          
        </DialogContent>
  );
}