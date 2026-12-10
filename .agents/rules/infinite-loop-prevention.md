---
name: infinite-loop-prevention
description: Mandatory prevention of infinite loops during task execution in Generador-de-juegos-para-imprimir.
trigger: always_on
---

# Regla de Prevención de Bucles Infinitos

Después de realizar **cualquier cambio** de código, siempre es obligatorio verificar que no se hayan introducido bucles infinitos o condiciones de parada que nunca se cumplan.

## Checklist de Prevención de Bucles Infinitos

### 1. Bucles For/Por
- Verificar que los bucles `for`, `for...of` y `for...in` tengan condiciones de parada claras
- Asegurar que las variables de contador se actualicen correctamente
- Verificar que no haya bucles anidados sin un caso de parida explícito

### 2. Bucles While/Do-While
- Las condiciones `while` y `do...while` deben tener una variable que cambie dentro del bucle
- Verificar que la variable de condición se actualice en cada iteración
- Si es necesario usar `break` explícito, documentarlo

### 3. Recursion
- Las funciones recursivas deben tener un caso base claro
- Verificar que la recursión tenga un límite máximo de profundidad
- Usar `return` para garantizar que el caso base detenga la recursión

### 4. Operaciones Async con Retries
- Los bucles que realizan peticiones HTTP deben tener un contador de intentos máximo
- Implementar timeout para operaciones que pueden tardar indefinidamente
- Usar banderas de control (`break`, `return`) cuando sea necesario

### 5. Búsqueda y Iteración sobre Arrays/Objetos
- Verificar que los iteradores no accedan a índices fuera de rango
- Asegurar que las comparaciones dentro de bucles sean consistentes
- Usar `Array.length` o `Object.keys().length` como límite seguro

## Patrones Prohibidos

```typescript
// ❌ PROHIBIDO - Bucle infinito potencial
for (let i = 0; i < array.length; i++) {
  // Sin incremento de i
}

// ✅ CORRECTO - Bucle con condición clara
for (let i = 0; i < array.length; i++) {
  // Procesar elemento
}
```

```typescript
// ❌ PROHIBIDO - Recursion sin caso base
function factorial(n: number): number {
  return n * factorial(n - 1);
}

// ✅ CORRECTO - Recursion con caso base
function factorial(n: number): number {
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}
```

## Regla de Reparación Inmediata

Si se detecta un posible bucle infinito:

1. **Detener** la ejecución inmediatamente (Ctrl+C o equivalente)
2. **Identificar** la condición que causa el bucle infinito
3. **Corregir** la lógica con un caso de parida explícito
4. **Re-ejecutar** las pruebas para verificar que el problema esté resuelto