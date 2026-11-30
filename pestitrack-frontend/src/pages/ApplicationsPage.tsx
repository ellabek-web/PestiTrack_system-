import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import AppsRoundedIcon from '@mui/icons-material/AppsRounded'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import EditRoundedIcon from '@mui/icons-material/EditRounded'
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded'
import { ApplicationDetailDialog } from '../components/ApplicationDetailDialog'
import { useFarm } from '../farms/FarmContext'
import { ApiError, apiRequest } from '../lib/api'
import type {
  ApplicationSafetyCheck,
  Field,
  InventoryBalance,
  PesticideApplication,
  Plot,
  Product,
  Worker,
} from '../types/api'
import { productRateUnits, weatherConditions } from '../types/api'

/* oxlint-disable react/set-state-in-effect -- dialog form resets from the selected application */

interface ApplicationPayload {
  fieldId: string
  plotId: string
  workerId: string
  treatmentDateUtc: string
  startTime: string
  endTime: string
  targetPest: string
  activeIngredient: string
  hectareDosage: number
  volume: number
  harvestIntervalDays: number
  realHarvestDate: string | null
  safetyInstruction: string
  authorizerName: string
  weatherCondition: string | null
  productId: string
  applicationRate: number
  rateUnit: string
}

function toTimeInput(value: string | null): string {
  return value ? value.slice(0, 5) : ''
}

function toDateInput(value: string): string {
  return value.slice(0, 10)
}

function addDays(dateStr: string, days: number): string {
  const date = new Date(`${dateStr}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

interface ApplicationFormProps {
  open: boolean
  application: PesticideApplication | null
  fields: Field[]
  plots: Plot[]
  workers: Worker[]
  products: Product[]
  saving: boolean
  error: string
  onClose: () => void
  onSave: (payload: ApplicationPayload) => void
}

function ApplicationForm({
  open,
  application,
  fields,
  plots,
  workers,
  products,
  saving,
  error,
  onClose,
  onSave,
}: ApplicationFormProps) {
  const [fieldId, setFieldId] = useState('')
  const [plotId, setPlotId] = useState('')
  const [workerId, setWorkerId] = useState('')
  const [treatmentDate, setTreatmentDate] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [targetPest, setTargetPest] = useState('')
  const [productId, setProductId] = useState('')
  const [applicationRate, setApplicationRate] = useState('')
  const [rateUnit, setRateUnit] = useState('L/ha')
  const [activeIngredient, setActiveIngredient] = useState('')
  const [hectareDosage, setHectareDosage] = useState('')
  const [volume, setVolume] = useState('')
  const [harvestIntervalDays, setHarvestIntervalDays] = useState('')
  const [realHarvestDate, setRealHarvestDate] = useState('')
  const [safetyInstruction, setSafetyInstruction] = useState('')
  const [authorizerName, setAuthorizerName] = useState('')
  const [weatherCondition, setWeatherCondition] = useState('')

  const activeFields = useMemo(
    () => fields.filter((field) => field.isActive),
    [fields],
  )
  const firstActiveFieldId = activeFields[0]?.id ?? ''
  const effectiveFieldId = activeFields.some((field) => field.id === fieldId)
    ? fieldId
    : firstActiveFieldId

  const plotsForField = useMemo(
    () =>
      plots.filter((plot) => plot.fieldId === effectiveFieldId && plot.isActive),
    [plots, effectiveFieldId],
  )
  const selectedPlot = plotsForField.find((plot) => plot.id === plotId)
  const activeProducts = useMemo(
    () => products.filter((product) => product.isActive),
    [products],
  )

  const permittedHarvestDate = useMemo(() => {
    const days = Number.parseInt(harvestIntervalDays, 10)
    if (!treatmentDate || Number.isNaN(days)) return ''
    return addDays(treatmentDate, days)
  }, [treatmentDate, harvestIntervalDays])

  useEffect(() => {
    if (!open) return
    const firstLine = application?.products[0]
    const firstProduct = firstLine
      ? products.find((product) => product.id === firstLine.productId)
      : undefined
    setFieldId(application?.fieldId ?? firstActiveFieldId)
    setPlotId(application?.plotId ?? '')
    setWorkerId(application?.workerId ?? workers[0]?.id ?? '')
    setTreatmentDate(
      application ? toDateInput(application.treatmentDateUtc) : toDateInput(new Date().toISOString()),
    )
    setStartTime(toTimeInput(application?.startTime ?? null))
    setEndTime(toTimeInput(application?.endTime ?? null))
    setTargetPest(application?.targetPest ?? '')
    setProductId(firstLine?.productId ?? '')
    setApplicationRate(firstLine ? firstLine.applicationRate.toString() : '')
    setRateUnit(firstLine?.rateUnit ?? 'L/ha')
    setActiveIngredient(
      application?.activeIngredient ?? firstProduct?.activeIngredient ?? '',
    )
    setHectareDosage(application?.hectareDosage?.toString() ?? '')
    setVolume(firstLine ? firstLine.quantityUsed.toString() : '')
    setHarvestIntervalDays(application?.harvestIntervalDays?.toString() ?? '')
    setRealHarvestDate(application?.realHarvestDate ?? '')
    setSafetyInstruction(application?.safetyInstruction ?? '')
    setAuthorizerName(application?.authorizerName ?? '')
    setWeatherCondition(application?.weatherCondition ?? '')
  }, [open, application, firstActiveFieldId, workers, products])

  // New applications default to the first plot of the selected field.
  useEffect(() => {
    if (!open || application || plotId) return
    const first = plotsForField[0]
    if (first) setPlotId(first.id)
  }, [open, application, plotsForField, plotId])

  const changeProduct = (nextProductId: string) => {
    const product = products.find((item) => item.id === nextProductId)
    setProductId(nextProductId)
    if (product) {
      setApplicationRate(product.rate.toString())
      setRateUnit(product.rateUnit)
      setActiveIngredient(product.activeIngredient ?? '')
      setHarvestIntervalDays(product.preHarvestIntervalDays?.toString() ?? '')
    }
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    onSave({
      fieldId: effectiveFieldId,
      plotId,
      workerId,
      treatmentDateUtc: new Date(`${treatmentDate}T00:00:00.000Z`).toISOString(),
      startTime: `${startTime}:00`,
      endTime: `${endTime}:00`,
      targetPest: targetPest.trim(),
      activeIngredient: activeIngredient.trim(),
      hectareDosage: Number(hectareDosage),
      volume: Number(volume),
      harvestIntervalDays: Number.parseInt(harvestIntervalDays, 10),
      realHarvestDate: realHarvestDate || null,
      safetyInstruction: safetyInstruction.trim(),
      authorizerName: authorizerName.trim(),
      weatherCondition: weatherCondition || null,
      productId,
      applicationRate: Number(applicationRate),
      rateUnit: rateUnit.trim(),
    })
  }

  const operators = workers.filter((worker) => worker.isActive && worker.isApplicator)

  return (
    <Dialog open={open} onClose={saving ? undefined : onClose} fullWidth maxWidth="lg">
      <Box component="form" onSubmit={handleSubmit}>
        <DialogTitle>{application ? 'Edit draft application' : 'New pesticide application'}</DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ pt: 1 }}>
            {error && <Alert severity="error">{error}</Alert>}
            {!plotsForField.length && (
              <Alert severity="warning">
                Add a plot for this field before creating an application.
              </Alert>
            )}
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
                gap: 2.5,
              }}
            >
              <FormControl required>
                <InputLabel id="application-field-label">Field Name</InputLabel>
                <Select
                  labelId="application-field-label"
                  label="Field Name"
                  value={effectiveFieldId}
                  onChange={(event) => {
                    setFieldId(event.target.value)
                    setPlotId('')
                  }}
                >
                  {activeFields.map((field) => (
                    <MenuItem key={field.id} value={field.id}>
                      {field.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl required>
                <InputLabel id="application-plot-label">Plot ID / Plot Number</InputLabel>
                <Select
                  labelId="application-plot-label"
                  label="Plot ID / Plot Number"
                  value={plotId}
                  onChange={(event) => setPlotId(event.target.value)}
                >
                  {plotsForField.map((plot) => (
                    <MenuItem key={plot.id} value={plot.id}>
                      {plot.plotNumber} — {plot.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField
                label="Plot Area"
                value={
                  selectedPlot
                    ? `${selectedPlot.areaHectares} ha (${selectedPlot.areaValue} ${selectedPlot.areaUnit === 'SquareMeters' ? 'm²' : selectedPlot.areaUnit})`
                    : ''
                }
                slotProps={{ input: { readOnly: true } }}
                helperText="From the selected plot"
              />
              <TextField
                label="Treatment Date"
                type="date"
                value={treatmentDate}
                onChange={(event) => setTreatmentDate(event.target.value)}
                slotProps={{ inputLabel: { shrink: true } }}
                required
              />
              <TextField
                label="Start Time"
                type="time"
                value={startTime}
                onChange={(event) => setStartTime(event.target.value)}
                slotProps={{ inputLabel: { shrink: true } }}
                required
              />
              <TextField
                label="End Time"
                type="time"
                value={endTime}
                onChange={(event) => setEndTime(event.target.value)}
                slotProps={{ inputLabel: { shrink: true } }}
                required
              />
              <FormControl required>
                <InputLabel id="operator-label">Operator Name</InputLabel>
                <Select
                  labelId="operator-label"
                  label="Operator Name"
                  value={workerId}
                  onChange={(event) => setWorkerId(event.target.value)}
                >
                  {operators.map((worker) => (
                    <MenuItem key={worker.id} value={worker.id}>
                      {worker.fullName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField
                label="Authorizer Name"
                value={authorizerName}
                onChange={(event) => setAuthorizerName(event.target.value)}
                slotProps={{ htmlInput: { maxLength: 200 } }}
                required
              />
              <TextField
                label="Target Pest"
                value={targetPest}
                onChange={(event) => setTargetPest(event.target.value)}
                slotProps={{ htmlInput: { maxLength: 200 } }}
                required
              />
            </Box>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
                gap: 2.5,
              }}
            >
              <FormControl required>
                <InputLabel id="application-product-label">Product Name</InputLabel>
                <Select
                  labelId="application-product-label"
                  label="Product Name"
                  value={productId}
                  onChange={(event) => changeProduct(event.target.value)}
                >
                  {activeProducts.map((product) => (
                    <MenuItem key={product.id} value={product.id}>
                      {product.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField
                label="Rate"
                type="number"
                value={applicationRate}
                onChange={(event) => setApplicationRate(event.target.value)}
                slotProps={{ htmlInput: { min: 0.0001, step: 'any' } }}
                helperText="From the product registration"
                required
              />
              <FormControl required>
                <InputLabel id="application-rate-unit-label">Rate Unit</InputLabel>
                <Select
                  labelId="application-rate-unit-label"
                  label="Rate Unit"
                  value={rateUnit}
                  onChange={(event) => setRateUnit(event.target.value)}
                >
                  {productRateUnits.map((unit) => (
                    <MenuItem key={unit} value={unit}>
                      {unit}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField
                label="Active Ingredient"
                value={activeIngredient}
                onChange={(event) => setActiveIngredient(event.target.value)}
                slotProps={{ htmlInput: { maxLength: 300 } }}
                helperText="From the product registration"
                required
              />
              <TextField
                label="Hectare (gm/cc)"
                type="number"
                value={hectareDosage}
                onChange={(event) => setHectareDosage(event.target.value)}
                slotProps={{ htmlInput: { min: 0.001, step: 'any' } }}
                required
              />
              <TextField
                label="Volume"
                type="number"
                value={volume}
                onChange={(event) => setVolume(event.target.value)}
                slotProps={{ htmlInput: { min: 0.001, step: 'any' } }}
                helperText={rateUnit ? `in ${rateUnit}` : undefined}
                required
              />
              <TextField
                label="Harvest Interval"
                type="number"
                value={harvestIntervalDays}
                onChange={(event) => setHarvestIntervalDays(event.target.value)}
                slotProps={{ htmlInput: { min: 0, max: 3650, step: 1 } }}
                helperText="Days after treatment"
                required
              />
              <TextField
                label="Permitted Harvest Date"
                type="date"
                value={permittedHarvestDate}
                slotProps={{ input: { readOnly: true }, inputLabel: { shrink: true } }}
                helperText="Treatment Date + Harvest Interval"
              />
              <TextField
                label="Real Harvest Date"
                type="date"
                value={realHarvestDate}
                onChange={(event) => setRealHarvestDate(event.target.value)}
                slotProps={{ inputLabel: { shrink: true } }}
              />
              <FormControl>
                <InputLabel id="application-weather-label">Weather</InputLabel>
                <Select
                  labelId="application-weather-label"
                  label="Weather"
                  value={weatherCondition}
                  onChange={(event) => setWeatherCondition(event.target.value)}
                >
                  <MenuItem value="">None</MenuItem>
                  {weatherConditions.map((condition) => (
                    <MenuItem key={condition} value={condition}>
                      {condition}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField
                label="Safety Instruction"
                value={safetyInstruction}
                onChange={(event) => setSafetyInstruction(event.target.value)}
                slotProps={{ htmlInput: { maxLength: 2000 } }}
                multiline
                minRows={2}
                required
              />
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={
              saving ||
              !plotsForField.length ||
              !operators.length ||
              !activeProducts.length
            }
          >
            {saving ? 'Saving…' : application ? 'Save draft' : 'Create draft'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}

interface CompleteDialogProps {
  farmId: string | null
  application: PesticideApplication | null
  balances: InventoryBalance[]
  completing: boolean
  error: string
  onClose: () => void
  onComplete: () => void
}

function CompleteDialog({
  farmId,
  application,
  balances,
  completing,
  error,
  onClose,
  onComplete,
}: CompleteDialogProps) {
  const safetyQuery = useQuery({
    queryKey: ['application-safety-check', farmId, application?.id],
    queryFn: () =>
      apiRequest<ApplicationSafetyCheck>(
        `/api/farms/${farmId}/applications/${application?.id}/safety-check`,
      ),
    enabled: Boolean(farmId && application?.id),
    retry: false,
  })

  const checks =
    application?.products.map((line) => {
      // Lines without a batch carry no stock deduction (Part 2 applications).
      if (!line.batchNumber) return { line, available: null, sufficient: true }
      const available =
        balances.find(
          (balance) =>
            balance.productId === line.productId &&
            balance.batchNumber.toLowerCase() === line.batchNumber.toLowerCase(),
        )?.quantityOnHand ?? 0
      return { line, available, sufficient: available >= line.quantityUsed }
    }) ?? []
  const hasSafetyViolations = Boolean(safetyQuery.data && !safetyQuery.data.isCompliant)
  const hasStockLines = checks.some((check) => check.line.batchNumber)
  const canComplete =
    checks.length > 0 &&
    checks.every((check) => check.sufficient) &&
    !hasSafetyViolations

  return (
    <Dialog open={Boolean(application)} onClose={completing ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>Complete pesticide application?</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          {error && <Alert severity="error">{error}</Alert>}
          {hasStockLines ? (
            <Alert severity="warning">
              Completion permanently issues inventory and the application can no longer be edited.
            </Alert>
          ) : (
            <Alert severity="info">
              Completion marks the application complete. No stock is deducted for this application.
            </Alert>
          )}
          {safetyQuery.data && (
            <Stack spacing={1}>
              {!safetyQuery.data.isCompliant && (
                <Alert severity="error">
                  Safety check found {safetyQuery.data.violationCount} violation(s). Resolve them before completing.
                </Alert>
              )}
              {safetyQuery.data.checks
                .filter((item) => item.severity !== 'Pass')
                .map((item, idx) => (
                  <Alert
                    key={`${item.code}-${idx}`}
                    severity={item.severity === 'Violation' ? 'error' : 'warning'}
                    sx={{ py: 0.5 }}
                  >
                    <strong>{item.title}:</strong> {item.message}
                  </Alert>
                ))}
              {(safetyQuery.data.reEntryAllowedAtUtc || safetyQuery.data.earliestSafeHarvestDate) && (
                <Alert severity="info" sx={{ py: 0.5 }}>
                  {safetyQuery.data.reEntryAllowedAtUtc && (
                    <span>
                      REI until {new Date(safetyQuery.data.reEntryAllowedAtUtc).toLocaleString()}
                    </span>
                  )}
                  {safetyQuery.data.reEntryAllowedAtUtc && safetyQuery.data.earliestSafeHarvestDate && ' · '}
                  {safetyQuery.data.earliestSafeHarvestDate && (
                    <span>Earliest safe harvest: {safetyQuery.data.earliestSafeHarvestDate}</span>
                  )}
                </Alert>
              )}
            </Stack>
          )}
          {checks.map(({ line, available, sufficient }) => (
            <Stack
              key={line.id}
              direction="row"
              sx={{ justifyContent: 'space-between', alignItems: 'center' }}
            >
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  {line.productName}
                  {line.batchNumber ? ` · ${line.batchNumber}` : ''}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {line.batchNumber
                    ? `Requires ${line.quantityUsed}; ${available} available`
                    : `Volume ${line.quantityUsed} ${line.rateUnit} · No stock deduction`}
                </Typography>
              </Box>
              <Chip
                size="small"
                label={sufficient ? 'Available' : 'Insufficient'}
                color={sufficient ? 'success' : 'error'}
              />
            </Stack>
          ))}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 3 }}>
        <Button onClick={onClose} disabled={completing}>
          Cancel
        </Button>
        <Button
          variant="contained"
          color="success"
          onClick={onComplete}
          disabled={completing || !canComplete}
        >
          {completing
            ? 'Completing…'
            : hasStockLines
              ? 'Complete and issue stock'
              : 'Complete application'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export function ApplicationsPage() {
  const queryClient = useQueryClient()
  const { selectedFarmId, selectedFarm, hasPermission } = useFarm()
  const canCreate = hasPermission('applications.create')
  const canComplete = hasPermission('applications.approve') && hasPermission('inventory.issue')
  const [formOpen, setFormOpen] = useState(false)
  const [editingApplication, setEditingApplication] =
    useState<PesticideApplication | null>(null)
  const [formError, setFormError] = useState('')
  const [completingApplication, setCompletingApplication] =
    useState<PesticideApplication | null>(null)
  const [completionError, setCompletionError] = useState('')
  const [viewingApplicationId, setViewingApplicationId] = useState<string | null>(null)
  const queryKey = ['applications', selectedFarmId]

  const applicationsQuery = useQuery({
    queryKey,
    queryFn: () =>
      apiRequest<PesticideApplication[]>(`/api/farms/${selectedFarmId}/applications`),
    enabled: Boolean(selectedFarmId),
    retry: false,
  })
  const fieldsQuery = useQuery({
    queryKey: ['fields', selectedFarmId],
    queryFn: () => apiRequest<Field[]>(`/api/farms/${selectedFarmId}/fields`),
    enabled: Boolean(selectedFarmId) && canCreate && hasPermission('fields.view'),
    retry: false,
  })
  const plotsQuery = useQuery({
    queryKey: ['plots', selectedFarmId],
    queryFn: () => apiRequest<Plot[]>(`/api/farms/${selectedFarmId}/plots`),
    enabled: Boolean(selectedFarmId) && canCreate && hasPermission('plots.view'),
    retry: false,
  })
  const workersQuery = useQuery({
    queryKey: ['workers', selectedFarmId],
    queryFn: () => apiRequest<Worker[]>(`/api/farms/${selectedFarmId}/workers`),
    enabled: Boolean(selectedFarmId) && canCreate && hasPermission('workers.view'),
    retry: false,
  })
  const productsQuery = useQuery({
    queryKey: ['products'],
    queryFn: () => apiRequest<Product[]>('/api/products'),
    enabled: canCreate,
    retry: false,
  })
  const balancesQuery = useQuery({
    queryKey: ['inventory-balances', selectedFarmId],
    queryFn: () =>
      apiRequest<InventoryBalance[]>(`/api/farms/${selectedFarmId}/inventory/balances`),
    enabled: Boolean(selectedFarmId) && (canCreate || canComplete) && hasPermission('inventory.view'),
    retry: false,
  })

  const saveMutation = useMutation({
    mutationFn: (payload: ApplicationPayload) =>
      apiRequest<PesticideApplication>(
        editingApplication
          ? `/api/farms/${selectedFarmId}/applications/${editingApplication.id}`
          : `/api/farms/${selectedFarmId}/applications`,
        {
          method: editingApplication ? 'PUT' : 'POST',
          body: JSON.stringify(payload),
        },
      ),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey })
      setFormOpen(false)
      setEditingApplication(null)
    },
    onError: (caught) =>
      setFormError(
        caught instanceof ApiError ? caught.message : 'Could not save the application.',
      ),
  })

  const completeMutation = useMutation({
    mutationFn: (application: PesticideApplication) =>
      apiRequest<PesticideApplication>(
        `/api/farms/${selectedFarmId}/applications/${application.id}/complete`,
        { method: 'POST' },
      ),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey }),
        queryClient.invalidateQueries({ queryKey: ['inventory-balances', selectedFarmId] }),
        queryClient.invalidateQueries({ queryKey: ['inventory-transactions', selectedFarmId] }),
      ])
      setCompletingApplication(null)
    },
    onError: (caught) =>
      setCompletionError(
        caught instanceof ApiError ? caught.message : 'Could not complete the application.',
      ),
  })

  const openForm = (application: PesticideApplication | null) => {
    setEditingApplication(application)
    setFormError('')
    setFormOpen(true)
  }

  const openCompletion = (application: PesticideApplication) => {
    setCompletingApplication(application)
    setCompletionError('')
  }

  if (!selectedFarmId) {
    return <Alert severity="info">Select a farm to manage pesticide applications.</Alert>
  }

  const pageError =
    applicationsQuery.error ??
    fieldsQuery.error ??
    plotsQuery.error ??
    workersQuery.error ??
    productsQuery.error ??
    balancesQuery.error

  return (
    <Stack spacing={3}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' }, gap: 2 }}
      >
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }} gutterBottom>
            Pesticide applications
          </Typography>
          <Typography color="text.secondary">
            Plan, review, and complete treatments for {selectedFarm?.name}.
          </Typography>
        </Box>
        {canCreate && (
          <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => openForm(null)}>
            New application
          </Button>
        )}
      </Stack>

      {pageError && (
        <Alert severity="error">
          {pageError instanceof ApiError ? pageError.message : 'Could not load application data.'}
        </Alert>
      )}

      <Card variant="outlined">
        {applicationsQuery.isLoading ? (
          <Box sx={{ p: 6, display: 'grid', placeItems: 'center' }}>
            <CircularProgress />
          </Box>
        ) : !applicationsQuery.data?.length ? (
          <Stack sx={{ p: 6, alignItems: 'center', textAlign: 'center' }} spacing={1.5}>
            <AppsRoundedIcon color="primary" sx={{ fontSize: 48 }} />
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              No pesticide applications
            </Typography>
            <Typography color="text.secondary">
              Create a draft application for a plot.
            </Typography>
          </Stack>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Treatment date</TableCell>
                  <TableCell>Field / crop</TableCell>
                  <TableCell>Target</TableCell>
                  <TableCell>Operator</TableCell>
                  <TableCell>Products</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {applicationsQuery.data.map((application) => (
                  <TableRow key={application.id} hover>
                    <TableCell>
                      {new Date(application.treatmentDateUtc).toLocaleDateString()}
                      {application.startTime && application.endTime && (
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                          {application.startTime.slice(0, 5)}–{application.endTime.slice(0, 5)}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>
                        {application.fieldName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {application.cropName}
                        {application.plotNumber ? ` · Plot ${application.plotNumber}` : ''}
                        {application.plotAreaHectares != null
                          ? ` · ${application.plotAreaHectares} ha`
                          : ` · ${application.areaTreatedHectares} ha`}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{application.targetPest}</Typography>
                      {application.applicationMethod && (
                        <Typography variant="caption" color="text.secondary">
                          {application.applicationMethod}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>{application.workerName}</TableCell>
                    <TableCell>
                      <Stack spacing={0.5}>
                        {application.products.map((line) => (
                          <Typography key={line.id} variant="caption">
                            {line.productName}: {line.quantityUsed} {line.rateUnit}
                            {line.batchNumber ? ` (${line.batchNumber})` : ''}
                          </Typography>
                        ))}
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={application.status}
                        size="small"
                        color={application.status === 'Completed' ? 'success' : 'warning'}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="View details">
                        <IconButton
                          onClick={() => setViewingApplicationId(application.id)}
                          aria-label="View application details"
                        >
                          <VisibilityRoundedIcon />
                        </IconButton>
                      </Tooltip>
                      {application.status === 'Draft' && (
                        <>
                          {canCreate && (
                            <Tooltip title="Edit draft">
                              <IconButton
                                onClick={() => openForm(application)}
                                aria-label="Edit draft application"
                              >
                                <EditRoundedIcon />
                              </IconButton>
                            </Tooltip>
                          )}
                          {canComplete && (
                            <Tooltip title="Complete application">
                              <IconButton
                                color="success"
                                onClick={() => openCompletion(application)}
                                aria-label="Complete application"
                              >
                                <CheckCircleRoundedIcon />
                              </IconButton>
                            </Tooltip>
                          )}
                        </>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>

      <ApplicationForm
        open={formOpen}
        application={editingApplication}
        fields={fieldsQuery.data ?? []}
        plots={plotsQuery.data ?? []}
        workers={workersQuery.data ?? []}
        products={productsQuery.data ?? []}
        saving={saveMutation.isPending}
        error={formError}
        onClose={() => setFormOpen(false)}
        onSave={(payload) => saveMutation.mutate(payload)}
      />
      <CompleteDialog
        farmId={selectedFarmId}
        application={completingApplication}
        balances={balancesQuery.data ?? []}
        completing={completeMutation.isPending}
        error={completionError}
        onClose={() => setCompletingApplication(null)}
        onComplete={() => {
          if (completingApplication) completeMutation.mutate(completingApplication)
        }}
      />
      <ApplicationDetailDialog
        farmId={selectedFarmId}
        applicationId={viewingApplicationId}
        onClose={() => setViewingApplicationId(null)}
      />
    </Stack>
  )
}
