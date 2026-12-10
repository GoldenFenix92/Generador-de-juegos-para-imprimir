---
name: subagent-delegation
description: Mandatory delegation to dedicated subagents for specific tasks in Generador-de-juegos-para-imprimir.
trigger: always_on
---

# Regla de Delegación a Subagentes

Cuando una tarea es compleja, requiere tiempo prolongado o puede beneficiarse de un enfoque especializado, es obligatorio delegarla a un subagente dedicado.

## Cuándo Delegar a un Subagente

### 1. Tareas Largas o Complejas
- Cuando la tarea requiere más de 5 minutos de ejecución continua
- Cuando involucra múltiples archivos o componentes interdependientes
- Cuando requiere búsquedas extensas o análisis profundo del código

### 2. Tareas Especializadas
- Análisis de código o arquitectura (`explore` agent)
- Creación de componentes UI/UX usando React y Tailwind (`frontend-design` skill)
- Procesamiento de PDFs con `@react-pdf/renderer` (`pdf` skill)
- Tests E2E con Playwright (`webapp-testing` skill)
- Generación de artefactos HTML complejos (`web-artifacts-builder` skill)

### 3. Operaciones de Mantenimiento
- Refactorización de código existente
- Auditoría de seguridad o rendimiento
- Generación de documentación
- Creación de nuevos tipos o interfaces

### 4. Tareas con Riesgo de Bloqueo
- Cuando una tarea podría quedarse esperando recursos externos (APIs, bases de datos)
- Operaciones que pueden fallar por condiciones externas

## Tipos de Subagentes Disponibles

| Subagente | Uso Recomendado | Cuándo Usar |
|-----------|-----------------|-------------|
| `explore` | Búsqueda rápida de código, estructuras, patrones | Cuando necesitas encontrar archivos, funciones o referencias específicas |
| `general` | Tareas complejas que requieren múltiples pasos | Cuando la tarea necesita investigación, análisis y ejecución |

## Skips Disponibles

| Skill | Uso Recomendado | Cuándo Usar |
|-------|-----------------|-------------|
| `frontend-design` | Diseño visual distintivo, tipografía, paleta de colores | Cuando creas o modificas UI/componentes visuales |
| `webapp-testing` | Tests E2E con Playwright | Cuando necesitas probar funcionalidad completa de UI |
| `pdf` | Procesamiento de PDFs | Cuando trabajas con generación o manipulación de PDFs |
| `web-artifacts-builder` | Artefactos HTML multi-componente | Cuando creas documentación o demos interactivas |
| `brand-guidelines` | Guías de marca corporativa | Cuando los colores y estilo son críticos |

## Protocolo de Delegación

### Paso 1: Definir el Propósito
Antes de delegar, clarifica:
- **Qué** tarea necesita el subagente
- **Por qué** es apropiado usar un subagente (complejidad, tiempo, especialización)
- **Qué resultado** esperas obtener

### Paso 2: Especificar las Instrucciones
Crea un prompt claro que incluya:
- Objetivo específico de la tarea
- Cualquier restricción o requisito
- Archivos o directorios de alcance
- Formato de salida deseado

### Paso 3: Seleccionar el Subagente Adecuado
- Usa `explore` para búsquedas y localización de código
- Usa `general` para tareas de investigación y ejecución múltiple
- Usa skills especializados para tareas del dominio específico

### Paso 4: Configurar Tiempo Límite
Los subagentes deben trabajar de forma autónoma pero con monitoreo:
- Tareas simples: 5-10 minutos
- Tareas complejas: 15-30 minutos
- Auditorías completas: 30-60 minutos

## Ejemplo de Delegación

```typescript
// Para búsquedas extensas en el código:
await tools.subagent.explore({
  query: "all API endpoints",
  thoroughness: "medium"
});

// Para tareas complejas de generación de UI:
await tools.subagent.web-artifacts-builder({
  prompt: "Create a dashboard for game statistics with React, Tailwind, and shadcn/ui components. Include a responsive layout with charts and a game grid display."
});
```

## Regla de Reparación Inmediata

Si un subagente no produce el resultado esperado:

1. **Detener** la tarea delegada
2. **Reformular** el prompt con más detalle o restricciones
3. **Re-delegar** con instrucciones corregidas
4. **Verificar** el resultado con pruebas de calidad