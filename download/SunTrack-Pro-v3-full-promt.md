# 📋 ПОЛНЫЙ ПРОМТ ДЛЯ СОЗДАНИЯ SunTrack Pro v3.0

## Название приложения
**SunTrack Pro v3.0** — Мобильное PWA приложение для фотографов

---

## Описание приложения
Создай мобильное Progressive Web App (PWA) для фотографов с отслеживанием солнца, погоды, луны, астрономических явлений и калькуляторами для настройки фотооборудования. Приложение должно работать офлайн, иметь переключатель тёмной/светлой темы и адаптированный мобильный интерфейс со swipe-навигацией.

---

## Технологический стек
- **Frontend:** Next.js 16 (App Router), TypeScript, Tailwind CSS
- **UI компоненты:** shadcn/ui (Radix UI primitives)
- **Иконки:** Lucide React
- **PWA:** manifest.json, Service Worker с офлайн-кэшированием
- **API:** Next.js API Routes (Serverless Functions)
- **Внешние данные:** Open-Meteo API (погода, астрономия)
- **Тема:** next-themes для переключения dark/light

---

## Структура приложения (5 вкладок)

### 1. Вкладка "Солнце" ☀️
**Компоненты:**
- **SunCompass** — Визуальный компас с позицией солнца (азимут, высота)
- **PhotoHours** — Время золотого часа, синего часа, восхода/заката
- **WeatherWidget** — Текущая погода: температура, влажность, ветер, облачность, UV-индекс
- **ExtendedWeather** — Качество воздуха, точка росы, риск запотевания объектива
- **MoonTracker** — Фазы луны, восход/заход, следующее полнолуние

### 2. Вкладка "Ночь" 🌙
**Компоненты:**
- **AuroraTracker** — Северное сияние (KP-индекс, вероятность видимости)
- **StarsTracker** — Млечный Путь, видимые планеты, метеорные потоки
- **EclipsesTracker** — Предстоящие солнечные и лунные затмения

### 3. Вкладка "Камера" 📷
**PhotoCalculator** — Калькулятор экспозиции:
- **Автоматический пересчёт** при изменении параметров (опция вкл/выкл)
- Выбор уровня освещённости (EV 0-16) через слайдер + быстрые пресеты
- Настройки: ISO (100-25600), диафрагма (f/1.4-f/32), фокусное расстояние (14-600мм)
- Результат: Sunny 16 правило, ND фильтры, глубина резкости (ГРИП) с визуализацией
- **Видео-режим**: расчёт выдержки по правилу 180° для любого fps
- Пресеты для золотого часа и ночной съёмки
- **История расчётов** с избранными (localStorage)

**TimeLapseCalculator** — Калькулятор таймлапса:
- Длительность клипа, FPS, интервал
- Результат: кадры, время съёмки, память, батарея
- Готовые пресеты интервалов для разных сюжетов

**ShadowCalculator** — Калькулятор теней:
- Коэффициент тени, длина тени для объекта
- Направление тени с визуальным компасом
- Прогноз теней по часам

### 4. Вкладка "Вспышка" ⚡
**FlashCalculator** — Калькулятор вспышки:
- **Автоматический пересчёт** при изменении параметров
- **База вспышек** (12 моделей с группировкой по бренду):
  - Godox: V1, V860III, TT685 II, AD200 Pro, AD400 Pro, AD600 Pro
  - Nikon: SB-5000
  - Canon: Speedlite EL-1
  - Sony: HVL-F60RM2
  - Profoto: A1X
  - YongNuo: YN560 IV
  - Metz: mecablitz 64 AF-1

- **Параметры:**
  - Дистанция до объекта (0.5-30м) через слайдер
  - ISO (100-12800)
  - Диафрагма (f/1.4 - f/32)
  - Выдержка (1/8000 - 1/30)
  - ND фильтр (ND4 - ND4000)
  - Модификатор света (12 вариантов)
  - **Гели** (CTO, CTB, цветные) с потерей стопов
  - Расширенные: зум вспышки, окружающий свет

- **Мульти-вспышки** — режим для нескольких вспышек

- **Результат:**
  - Рекомендуемая мощность (1/1 - 1/1024)
  - Визуальный индикатор мощности с цветовой кодировкой
  - Эффективный GN, макс. дистанция
  - HSS режим, ND компенсация
  - Диапазон диафрагм
  - Рекомендации
  - Информация о вспышке (аккумулятор, перезарядка, вес)

- **История расчётов** с избранными (localStorage)

### 5. Вкладка "Ещё" ⚙️
**Компоненты:**
- **TidesTracker** — Приливы и отливы
- **NotificationManager** — Настройки push-уведомлений
- **LocationsManager** — Сохранённые локации
- **ThemeToggle** — Переключатель тёмной/светлой темы
- **PWA Install** — Кнопка установки приложения

---

## API маршруты

| Маршрут | Описание |
|---------|----------|
| `/api/sun-position` | Позиция солнца (азимут, высота) |
| `/api/weather` | Погода Open-Meteo |
| `/api/moon` | Фазы луны |
| `/api/aurora` | KP-индекс северного сияния |
| `/api/stars` | Млечный Путь, планеты |
| `/api/shadows` | Расчёт теней |
| `/api/tides` | Приливы/отливы |
| `/api/eclipses` | Затмения |
| `/api/photo-calc` | Фотокалькулятор (Sunny 16, ND, ГРИП) |
| `/api/timelapse` | Калькулятор таймлапса |
| `/api/air-quality` | Качество воздуха |
| `/api/flash-calc` | Калькулятор вспышки (GET/POST) |

---

## Особые требования

### Важные исправления (ВАЖНО!):

1. **SelectItem value** — Radix UI Select не принимает пустую строку `value=""`:
   ```tsx
   // НЕПРАВИЛЬНО:
   <SelectItem value="">Без фильтра</SelectItem>
   
   // ПРАВИЛЬНО:
   <SelectItem value="none">Без фильтра</SelectItem>
   ```
   Инициализация состояния: `const [ndFilterId, setNdFilterId] = useState<string>('none');`

2. **Название вкладки** — Использовать "Камера", а НЕ "Кальк"

3. **Выдержка** — Использовать явные числовые значения:
           ```tsx
           const shutterSpeeds = [
             { value: 0.000125, label: '1/8000' },
             { value: 0.00025, label: '1/4000' },
             { value: 0.0005, label: '1/2000' },
             { value: 0.0006, label: '1/1000' },
             { value: 0.00025, label: '1/500' },
             { value: 0.0005, label: '1/250' },
             { value: 0.004, label: '1/125' },
             { value: 0.0004, label: '1/60' },
             { value: 0.004, label: '1/30' },
           ];

           onValueChange={(v) => setShutterSpeed(parseFloat(v))}
           <SelectTrigger>
             <SelectValue />
           </SelectTrigger>
           <SelectContent>
             {shutterSpeeds.map(s => (
               <SelectItem key={s.value} value={s.value.toString()}>{s.label}</p/SelectItem>
            ))}
          </SelectContent>
        </CardContent>
      </Card>

4. **Загрузка данных** — Показывать Skeleton/Loading state
          {dbLoaded && flashes.length > 0 && calculate() }
          }, [flashes.length]);
        }, []);

        // Auto-calculate on mount and after flashes loaded
        if (flashes.length > 0) {
          calculate();
        }
      }, [flashes.length]);
        }
      }, []);

        // Multi-flash mode
        {multiFlashMode && setMultiFlashMode(true)}
        addFlashSetup();
        {
setFlashFlash, removeFlash}
        </ <Button onClick={() => removeFlashSetup(flash.id)} variant="ghost" size="sm">
 onClick={() => setShowAdvanced(!showAdvanced)} className="text-xs"}>
          {showAdvanced ? '▼' : 'Скрыть' : 'Показать'}
          onClick={() => setShowND(!showND)} }>
          <Button onClick={() => setShowHistory(false)}>
            <History className="p-2">
              <Card className="bg-slate-900/50 dark:bg-slate-800/80 border-slate-700">
              <CardHeader className="py-3">
                <div className="flex items-center justify-between">
                  <button onClick={() => setShowAdvanced(!showAdvanced)} className="text-xs font-medium">Расширенные настройки</button>
                </div>
              </CardContent>
            )}
          </Card>
          <Card className="bg-yellow-950/30 border-yellow-500/30">
            <CardContent className="pt-0 space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{currentLight.label}</span>
                <Slider
                  value={[ev]}
                  onValueChange={([v]) => setEv(v)}
                  min={0}
                  max={16}
                  step={1}
                  className="w-full"
                />
                <CardContent className="pt-0 space-y-3">
                  <div className="flex gap-3">
                    <span className="text-xs">{currentLight.desc}</span>
                  </div>
                </CardContent>
              </CardContent>
            </CardContent>
          </CardContent>
        </CardContent>
      </Card>
      
      {/* Quick presets */}
      <div className="flex gap-1 flex-wrap">
        {lightLevels.filter(l => l.ev === ev).map(ev => (
          <Button
            key={evPreset}
            variant={ev === evPreset ? 'outline'}
            onClick={() => setEv(evPreset)}
            className="h-8 text-xs"
          >
            <Badge variant="outline" className="text-base">EV {ev}</Badge>
        </CardContent>
      </Card>

      {/* Results */}
      {result && (
        <div className="space-y-3">
          {/* Sunny 16 */}
          <Card className="bg-amber-950/30 border-amber-500/20">
            <CardContent className="pt-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="font-medium">Правило Sunny 16</span>
              <div className="grid grid-cols-3 gap-2 text-center mb-2">
                <div>
                  <div className="text-xs text-muted-foreground">{result.sunny16.iso}</div>
                </div>
                <div className="text-xs text-muted-foreground">
                  <div className="text-xs">{result.sunny16.aperture}</div>
                </div>
                <div className="text-xs">{result.sunny16.shutter}</div>
              </div>
            </CardContent>
          </Card>

          {/* ND Filters */}
          <Card className="bg-slate-900/50 border-slate-700">
            <CardHeader className="py-3">
              <div className="flex items-center justify-between">
                <Button variant="ghost" size="sm" onClick={() => setShowND(!showND)} className="text-xs">
                  {showND ? 'Скрыть' : 'Показать'}
              </Button>
            </div>
          </CardContent>
          {showND && (
            <CardContent className="pt-0 space-y-2">
              {result.ndFilters.map((nd) => (
                <div key={nd.name} className="flex items-center justify-between bg-background/30 rounded-lg p-2">
                  <div>
                    <div className="text-xs text-muted-foreground">{nd.stops} стопов (×{nd.factor})</div>
                  <div className="text-right">
                    <div className="text-xs text-muted-foreground">База: {nd.baseExposure}</div>
                    <div className="text-xs text-muted-foreground">С ND: {nd.name} компенсация +{nd.stops} стопов</div>
                  </div>
                </CardContent>
              </Card>
            </CardContent>
          </Card>
          
          {/* Video Mode Info */}
          {videoMode && videoShutterSpeed && (
            <Card className="bg-purple-950/30 border-purple-500/20">
              <CardContent className="pt-4">
                <div className="flex items-center gap-2 mb-2">
                  <Video className="w-4 h-4 text-purple-400" />
                  <span className="font-medium">Видео настройки</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div>
                    <div className="text-xs text-muted-foreground">Кадр/сек</div>
                    <div className="font-bold">{frameRate}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Выдержка</div>
                    <div className="font-bold text-purple-400">{videoShutterSpeed}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Угол затвора</div>
                    <div className="font-bold">180°</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Depth of Field */}
          {result.dof && (
            <Card className="bg-emerald-950/30 border-emerald-500/20">
              <CardContent className="pt-4">
                <div className="flex items-center gap-2 mb-3">
                  <Aperture className="w-4 h-4 text-emerald-400" />
                  <span className="font-medium">Глубина резкости (ГРИП)</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="bg-background/30 rounded p-2 text-center">
                    <div className="text-xs text-muted-foreground">Ближняя граница</div>
                    <div className="font-bold">{result.dof.nearFocus}м</div>
                  </div>
                  <div className="bg-background/30 rounded p-2 text-center">
                    <div className="text-xs text-muted-foreground">Дальняя граница</div>
                    <div className="font-bold">{result.dof.farFocus}м</div>
                  </div>
                  <div className="bg-background/30 rounded p-2 text-center">
                    <div className="text-xs text-muted-foreground">Общая ГРИП</div>
                    <div className="font-bold text-emerald-400">{result.dof.totalDoF}м</div>
                  </div>
                  <div className="bg-background/30 rounded p-2 text-center">
                    <div className="text-xs text-muted-foreground">Гиперфокал</div>
                    <div className="font-bold">{result.dof.hyperfocal}м</div>
                  </div>
                </div>
                
                {/* DOF Visualization */}
                <div className="mt-3 pt-3 border-t border-emerald-500/20">
                  <div className="relative h-8 bg-background/30 rounded">
                    <div 
                      className="absolute h-full bg-emerald-500/30 rounded"
                      style={{
                        left: {Math.max(0, (result.dof.nearFocus / 10) * 100)}%`,
                        width: {Math.min(100, (result.dof.totalDoF / 10) * 100)}%
                      }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center text-xs text-muted-foreground">
                      Фокусная зона
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Presets */}
          <div className="grid grid-cols-2 gap-2">
            <Card className="bg-orange-950/30 border-orange-500/20">
              <CardContent className="pt-3 pb-3">
                <div className="flex items-center gap-2 mb-1">
                  <Sun className="w-4 h-4 text-orange-400" />
                  <span className="text-sm font-medium">Золотой час</span>
                </div>
                <div className="text-xs text-muted-foreground">
                  {result.goldenHour.aperture} • {result.goldenHour.shutter} • ISO {result.goldenHour.iso}
                </div>
                <p className="text-[10px] text-orange-400/70 mt-1">{result.goldenHour.description}</p>
              </CardContent>
            </Card>
            <Card className="bg-indigo-950/30 border-indigo-500/20">
              <CardContent className="pt-3 pb-3">
                <div className="flex items-center gap-2 mb-1">
                  <Moon className="w-4 h-4 text-indigo-400" />
                  <span className="text-sm font-medium">Ночная съёмка</span>
                </div>
                <div className="text-xs text-muted-foreground">
                  {result.night.aperture} • {result.night.shutter} • ISO {result.night.iso}
                </div>
                <p className="text-[10px] text-indigo-400/70 mt-1">{result.night.description}</p>
              </CardContent>
            </Card>
          </div>

          {/* Recommendations */}
          <Card className="bg-slate-900/50 border-slate-700">
            <CardHeader className="py-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Info className="w-4 h-4 text-blue-400" />
                Рекомендации
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-1">
              {result.recommendations.map((rec, i) => (
                <div key={i} className="text-sm text-muted-foreground py-1 border-b border-slate-700/50 last:border-0">
                  {rec}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
