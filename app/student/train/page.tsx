import SocraticChat from "@/components/SocraticChat";

export default function TrainPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">🧔 소크라테스 트레이너</h1>
        <p className="mt-1 text-sm text-primary/60">
          코치는 정답을 알려주지 않아요. 질문을 따라가다 보면 네 생각이
          깊어질 거야.
        </p>
      </div>
      <SocraticChat />
    </div>
  );
}
