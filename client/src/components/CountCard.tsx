interface Props {
  label: string;
  count: number;
}

// One number on the dashboard. Use it inside a Bootstrap "row".
export default function CountCard({ label, count }: Props) {
  return (
    <div className="col-6 col-lg-3">
      <div className="card h-100">
        <div className="card-body">
          <div className="text-body-secondary">{label}</div>
          <div className="fs-2 fw-semibold">{count}</div>
        </div>
      </div>
    </div>
  );
}
