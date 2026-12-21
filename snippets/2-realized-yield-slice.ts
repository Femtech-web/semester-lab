// Spend the yield, keep the principal (in SOL): how much JitoSOL is "yield" since a deposit?
// slice = depositSol / rateAtDeposit − depositSol / rateNow. Selling only the slice leaves exactly depositSol of value.
export function yieldSlice(depositSol: number, rateAtDeposit: number, rateNow: number) {
  const sharesBought = depositSol / rateAtDeposit;
  const sharesThatStillHoldPrincipal = depositSol / rateNow;
  return sharesBought - sharesThatStillHoldPrincipal; // JitoSOL you may sell
}
// 100 SOL deposited on 21 Dec 2025 (rate 1.250548), measured at the window end, 20 Dec 2026 (rate 1.317688).
// The live check one epoch later used the on-chain rate 1.317876, giving 4.0853 JitoSOL (unrounded 4.085289).
console.log(yieldSlice(100, 1.250548, 1.317688).toFixed(4), "JitoSOL"); // ≈ 4.0743
