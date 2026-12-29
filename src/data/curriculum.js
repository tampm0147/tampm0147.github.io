import { normalizeText } from '../utils/text.js';

// Curriculum knowledge catalog (HK1–HK6) for Geomatics Studio.
// Summaries and source citations are verified against local coursework archives;
// no source files or local disk paths are exposed to the UI.

export const SEMESTERS = [1, 2, 3, 4, 5, 6];

export const VALID_SOURCE_KINDS = [
  'Giáo trình',
  'Bài giảng',
  'Quy phạm',
  'Thực hành',
  'Tham khảo',
];

export const VALID_TOOLS = ['webgis', 'vn2000', 'terrain3d'];

export const TOOL_META = {
  webgis: {
    id: 'webgis',
    label: 'Mở Bản đồ WebGIS',
    shortLabel: 'WebGIS',
    description: 'Đo khoảng cách, diện tích và quan sát lớp nền bản đồ',
  },
  vn2000: {
    id: 'vn2000',
    label: 'Mở Chuyển đổi VN-2000',
    shortLabel: 'VN-2000',
    description: 'Chuyển tọa độ giữa WGS-84 và VN-2000 theo kinh tuyến trục',
  },
  terrain3d: {
    id: 'terrain3d',
    label: 'Mở Địa hình 3D',
    shortLabel: '3D Terrain',
    description: 'Quan sát mô hình bề mặt địa hình và độ cao trực quan',
  },
};

export const CURRICULUM_COURSES = [
  // ─── HK1 ───────────────────────────────────────────────────────
  {
    id: 'nhap-mon-trac-dia',
    semester: 1,
    title: 'Nhập môn Trắc địa',
    summary:
      'Tổng quan ngành Kỹ thuật Trắc địa – Bản đồ và Địa tin học, từ mô hình Trái Đất, sai số đo đến định vị, viễn thám và GIS.',
    status: 'ready',
    points: [
      'Cấu trúc ngành Trắc địa – Địa tin học (theo khung ISO/TC 211) và 4 giai đoạn phát triển: thiên văn trắc địa, hình học, vật lý và vệ tinh.',
      'Các bề mặt tham chiếu cơ bản gồm mặt đất thực, mặt Geoid và mặt Ellipsoid cùng khoảng cách dị thường độ cao N giữa Geoid và Ellipsoid.',
      'Phân biệt hệ tọa độ thiên văn, hệ tọa độ trắc địa, hệ Descartes không gian, phép chiếu hình trụ ngang Mercator và các hệ quy chiếu tại Việt Nam (HN-72, Indian 54, WGS-84, VN-2000).',
      'Khái niệm phép đo trực tiếp/gián tiếp, nguồn và phân loại sai số, phân biệt độ chụm (precision) với độ đúng (accuracy) và trị xác suất nhất.',
      'Tổng quan phương pháp định vị tĩnh và động, dụng cụ đo góc – đo dài truyền thống và các hệ thống định vị vô tuyến.',
      'Giới thiệu lịch sử và nguyên lý viễn thám, GIS cùng ứng dụng Địa tin học trong xây dựng dân dụng, đô thị thông minh và quản lý đất đai.',
      'Chuẩn mực đạo đức nghề nghiệp và trách nhiệm kỹ sư khi thu thập, xử lý và công bố dữ liệu không gian.',
    ],
    sources: [
      { title: 'Nhập môn Kỹ thuật Địa tin học (HCMUNRE)', kind: 'Bài giảng' },
      { title: 'Trái Đất và cách biểu diễn bề mặt Trái Đất — Chương 1', kind: 'Bài giảng' },
      { title: 'Phân tích sai số đo trong Địa tin học — Chương 2', kind: 'Bài giảng' },
      { title: 'Các phương pháp định vị — Chương 3', kind: 'Bài giảng' },
      { title: 'Ứng dụng Địa tin học & Đạo đức nghề nghiệp', kind: 'Bài giảng' },
    ],
    tools: ['vn2000', 'webgis'],
    sourceFolder: '01_Hoc_Ky_1/Nhap_mon_Trac_dia',
  },
  {
    id: 'dia-mao',
    semester: 1,
    title: 'Địa mạo',
    summary:
      'Nghiên cứu hình thái, nguồn gốc, tuổi và quy luật biến đổi của các dạng địa hình bề mặt vỏ Trái Đất.',
    status: 'ready',
    points: [
      'Đối tượng và phương pháp nghiên cứu địa mạo học: phân tích địa hình theo bốn trục hình thái, nguồn gốc, tuổi trầm tích và quy luật phát triển.',
      'Cấu tạo địa hình từ các yếu tố bề mặt (đỉnh, sườn), đường đặc trưng và điểm đặc trưng cùng nguyên tắc phân loại địa hình.',
      'Tác động tương hỗ giữa nội lực (vận động kiến tạo, cấu trúc địa chất, núi lửa) làm gồ ghề bề mặt và ngoại lực có xu hướng san bằng địa hình.',
      'Vai trò của phong hóa, khí hậu và bào mòn trong quá trình hình thành và biến đổi sườn, đỉnh và bề mặt san bằng.',
      'Hoạt động địa mạo của dòng chảy trên mặt (phá hủy, vận chuyển, tích tụ) tạo khe rãnh xói mòn, thung lũng sông, bãi bồi, thềm và đồng bằng phù sa.',
      'Đặc điểm các dạng địa hình điển hình: miền núi, đồng bằng, cao nguyên, núi lửa, bờ biển và địa hình do gió.',
      'Cơ sở thành lập và đọc hiểu bản đồ địa mạo phục vụ nhận diện đặc điểm bề mặt trong khảo sát trắc địa.',
    ],
    sources: [
      { title: 'Mở đầu Địa mạo học — Nhiệm vụ, đối tượng và phương pháp nghiên cứu', kind: 'Bài giảng' },
      { title: 'Địa hình, nhân tố thành tạo và các quá trình địa mạo (Chương 1–4)', kind: 'Bài giảng' },
      { title: 'Địa mạo đại cương (Đào Đình Bắc)', kind: 'Giáo trình' },
      { title: 'Bản đồ địa mạo', kind: 'Bài giảng' },
    ],
    tools: ['terrain3d'],
    sourceFolder: '01_Hoc_Ky_1/Dia_mao',
  },

  // ─── HK2 ───────────────────────────────────────────────────────
  {
    id: 'trac-dia-dai-cuong',
    semester: 2,
    title: 'Trắc địa đại cương',
    summary:
      'Kiến thức nền tảng về hệ tọa độ, định hướng đường thẳng, lý thuyết sai số và các phép đo góc, đo dài, đo cao cơ bản.',
    status: 'ready',
    points: [
      'Đơn vị đo trong trắc địa, mặt quy chiếu, hệ tọa độ phẳng vuông góc và các đặc trưng của hệ VN-2000 (ellipsoid WGS-84, phép chiếu UTM, múi chiếu 6° có hệ số biến dạng kinh tuyến trục m = 0,9996).',
      'Khái niệm bản đồ, bình đồ, mặt cắt địa hình, tỷ lệ bản đồ, thước tỷ lệ và cách biểu diễn dáng đất – địa vật.',
      'Định hướng đường thẳng theo góc phương vị và giải hai bài toán trắc địa thuận – nghịch trên mặt phẳng tọa độ.',
      'Cơ sở lý thuyết sai số đo đạc và đánh giá độ chính xác kết quả đo trực tiếp và hàm các trị đo.',
      'Cấu tạo, cân bằng và quy trình đo góc bằng, góc đứng bằng máy kinh vĩ; đo dài trực tiếp và gián tiếp.',
      'Nguyên lý đo cao hình học và đo cao lượng giác bằng máy thủy bình, mia và máy kinh vĩ.',
      'Thành lập lưới khống chế trắc địa cơ bản, đo vẽ bản đồ địa hình tỷ lệ lớn và giới thiệu công tác trắc địa công trình.',
    ],
    sources: [
      { title: 'Trắc địa đại cương (PGS.TS. Phạm Văn Chuyên)', kind: 'Giáo trình' },
      { title: 'Giáo trình Trắc địa cơ sở — Phần I', kind: 'Giáo trình' },
      { title: 'Bài giảng Trắc địa đại cương (ThS. Nguyễn Tấn Lực)', kind: 'Bài giảng' },
      { title: 'Máy kinh vĩ và các phương pháp đo góc, đo dài', kind: 'Tham khảo' },
    ],
    tools: ['vn2000', 'webgis'],
    sourceFolder: '02_Hoc_Ky_2/Trac_dia_dai_cuong',
  },
  {
    id: 'ban-do-dai-cuong',
    semester: 2,
    title: 'Bản đồ đại cương',
    summary:
      'Lý thuyết nền về bản đồ học: định nghĩa, cơ sở toán học, ngôn ngữ ký hiệu, phương pháp thể hiện và khái quát hóa bản đồ.',
    status: 'ready',
    points: [
      'Định nghĩa, phân loại bản đồ theo nội dung – tỷ lệ và vai trò của bản đồ trong nhận thức, định hướng và truyền đạt thông tin không gian.',
      'Cơ sở toán học của bản đồ: mô hình Trái Đất (Geoid, Ellipsoid), phép chiếu bản đồ, tỷ lệ, lưới tọa độ và hệ thống điểm mốc khống chế.',
      'Ngôn ngữ bản đồ và ưu thế của hệ thống ký hiệu trong việc truyền tải vị trí, phân bố không gian lẫn thuộc tính định lượng – định tính.',
      'Các phương pháp thể hiện nội dung bản đồ: ký hiệu điểm, ký hiệu tuyến, đường chuyển động, đường đẳng trị, khoanh vùng, phân vùng, chấm điểm, biểu đồ và đồ giải.',
      'Khái quát hóa bản đồ: nguyên tắc chọn lọc, giản lược và tổng hợp chi tiết theo tỷ lệ và mục đích sử dụng.',
      'Đặc trưng bản đồ địa hình là bản đồ địa lý chung tỷ lệ vừa và lớn (từ 1:1.000.000 trở lên), bố cục khung, phân mảnh và hai nhóm nội dung tự nhiên – kinh tế xã hội.',
    ],
    sources: [
      { title: 'Giáo trình Bản đồ học đại cương', kind: 'Giáo trình' },
      { title: 'Ý niệm chung và Cơ sở toán học của bản đồ', kind: 'Bài giảng' },
      { title: 'Ngôn ngữ bản đồ và Phương pháp thể hiện nội dung bản đồ', kind: 'Bài giảng' },
      { title: 'Khái quát hóa bản đồ và Bản đồ địa hình', kind: 'Bài giảng' },
    ],
    tools: ['webgis'],
    sourceFolder: '02_Hoc_Ky_2/Ban_do_dai_cuong',
  },

  // ─── HK3 ───────────────────────────────────────────────────────
  {
    id: 'gis-dai-cuong',
    semester: 3,
    title: 'GIS đại cương',
    summary:
      'Tổng quan hệ thống thông tin địa lý từ mô hình dữ liệu không gian – thuộc tính đến nhập, quản lý, phân tích và xuất bản đồ.',
    status: 'ready',
    points: [
      'Khái niệm thông tin địa lý, lịch sử phát triển GIS, 4 thành phần cốt lõi (phần cứng, phần mềm, con người, quy trình) và chuỗi chức năng nhập – lưu trữ – phân tích – xuất.',
      'Cơ sở hệ tọa độ địa lý, hệ tọa độ phẳng, phép chiếu UTM và cách biểu diễn tọa độ trong hệ VN-2000 trên môi trường GIS.',
      'Mô hình dữ liệu Raster (nguyên tắc ô lưới, kỹ thuật nén dữ liệu) và mô hình Vector (cấu trúc Spaghetti và Topology) cùng chuyển đổi giữa hai mô hình.',
      'Tổ chức dữ liệu theo lớp chuyên đề và liên kết bảng thuộc tính gắn với từng đối tượng không gian.',
      'Quy trình nhập dữ liệu GIS từ bản đồ giấy, bản đồ số, ảnh viễn thám và đo đạc trực tiếp (trắc địa, GPS), kết hợp xây dựng siêu dữ liệu (Metadata).',
      'Các nhóm chức năng xử lý, hiệu chỉnh, phân tích không gian cơ bản và kết xuất sản phẩm bản đồ trong môi trường ArcView/GIS.',
    ],
    sources: [
      { title: 'Ý niệm GIS, Dữ liệu địa lý, Nhập – Quản lý và Phân tích xuất dữ liệu', kind: 'Bài giảng' },
      { title: 'Tài liệu học tập GIS đại cương', kind: 'Giáo trình' },
      { title: 'Bài giảng GIS cơ bản (Giới thiệu, Hệ tọa độ, Mô hình dữ liệu, Phân tích)', kind: 'Bài giảng' },
      { title: 'Hướng dẫn thực hành ArcView GIS (Bài 0–5)', kind: 'Thực hành' },
    ],
    tools: ['webgis', 'vn2000'],
    sourceFolder: '03_Hoc_Ky_3/GIS_Dai_cuong',
  },
  {
    id: 'thuc-tap-trac-dia-dai-cuong',
    semester: 3,
    title: 'Thực tập trắc địa đại cương',
    summary:
      'Rèn luyện thao tác hiện trường với máy thủy bình, máy kinh vĩ, đo lưới khống chế cơ bản và sử dụng bản đồ địa hình.',
    status: 'ready',
    points: [
      'Quy định an toàn, bảo quản thiết bị và tổ chức đo đạc ngoại nghiệp cho nhóm thực tập trắc địa.',
      'Thao tác dựng máy, cân bằng, đọc mia và thực hiện đo cao hình học cũng như bố trí cao độ bằng máy thủy bình.',
      'Xây dựng lưới khống chế độ cao cơ bản: chọn tuyến, đo chênh cao đi – về, kiểm tra sai số khép và tính bình sai độ cao.',
      'Thực hành đo góc bằng, góc đứng và đo khoảng cách phục vụ thành lập đường chuyền khống chế mặt bằng.',
      'Đo vẽ chi tiết địa vật – dáng đất khu vực nhỏ và xử lý sổ đo ngoại nghiệp.',
      'Kỹ năng đọc, định hướng và khai thác bản đồ địa hình (xác định tọa độ, độ cao, độ dốc, mặt cắt địa hình).',
    ],
    sources: [
      { title: 'Hướng dẫn thực hành Trắc địa đại cương (PGS.TS. Phạm Văn Chuyên)', kind: 'Thực hành' },
      { title: 'Hướng dẫn thực hành Trắc địa đại cương (2015)', kind: 'Thực hành' },
      { title: 'Bài giảng Thực tập Trắc địa (Nguyễn Phước Công)', kind: 'Bài giảng' },
      { title: 'Xây dựng lưới khống chế độ cao & Sử dụng bản đồ', kind: 'Bài giảng' },
    ],
    tools: ['webgis', 'terrain3d'],
    sourceFolder: '03_Hoc_Ky_3/Thuc_tap_trac_dia_dai_cuong',
  },
  {
    id: 'xu-ly-so-lieu-trac-dia',
    semester: 3,
    title: 'Xử lý số liệu trắc địa',
    summary:
      'Cơ sở toán thống kê và lý thuyết sai số để xử lý trị đo lặp, tính trọng số và đặt nền tảng cho bình sai lưới trắc địa.',
    status: 'ready',
    points: [
      'Nhiệm vụ lý thuyết sai số đo đạc: quy tắc chữ số có nghĩa, làm tròn số gần đúng và đánh giá độ lệch giữa trị đo với trị thực.',
      'Phân loại sai số (sai lầm, sai số hệ thống, sai số ngẫu nhiên) và các tiêu chuẩn đánh giá độ chính xác kết quả đo.',
      'Xử lý số liệu đo lặp một đại lượng nhiều lần cùng độ chính xác: tìm trị xác suất nhất (trung bình cộng) và sai số trung phương.',
      'Khái niệm trọng số và xử lý trị đo lặp khác độ chính xác bằng trung bình trọng số, kèm kiểm tra sai số khép đo đi – đo về hoặc thuận – đảo kính.',
      'Phân biệt trị đo đủ và trị đo dư, vai trò của trị đo dư trong phát hiện sai lầm và nâng cao độ tin cậy mạng lưới.',
      'Cơ sở lý thuyết bình sai đồng thời các trị đo và thiết lập mối liên hệ toán học giữa trị đo, số hiệu chỉnh và điều kiện hình học.',
    ],
    sources: [
      { title: 'Bài giảng Xử lý số liệu trắc địa (ThS. Thái Văn Hòa)', kind: 'Bài giảng' },
      { title: 'Xử lý số liệu trắc địa — Chương 1, 2, 3', kind: 'Bài giảng' },
      { title: 'Tính toán trắc địa và cơ sở dữ liệu', kind: 'Giáo trình' },
    ],
    tools: [],
    sourceFolder: '03_Hoc_Ky_3/Xu_ly_so_lieu_trac_dia',
  },

  // ─── HK4 ───────────────────────────────────────────────────────
  {
    id: 'ban-do-dia-hinh',
    semester: 4,
    title: 'Bản đồ địa hình',
    summary:
      'Hệ thống kiến thức chuyên sâu về cơ sở toán học, chia mảnh, khái quát hóa, hệ ký hiệu và quy trình biên tập bản đồ địa hình.',
    status: 'ready',
    points: [
      'Khái niệm, tính chất, phân loại và giá trị pháp lý – kỹ thuật của hệ thống bản đồ địa hình quốc gia Việt Nam.',
      'Cơ sở toán học bản đồ địa hình: phép chiếu hình dùng tại Việt Nam, hệ quy chiếu tọa độ quốc gia, lưới tọa độ, điểm khống chế, tỷ lệ và góc phương hướng.',
      'Hệ thống chia mảnh, đánh số hiệu mảnh, bố cục khung hình thang (giới hạn bởi kinh tuyến và vĩ tuyến biên) và đánh giá độ chính xác bản đồ địa hình.',
      'Nguyên tắc và mục đích tổng quát hóa (khái quát hóa) các yếu tố nội dung bản đồ địa hình đảm bảo tính nhất trí và phản ánh đặc trưng lãnh thổ.',
      'Hệ thống ký hiệu bản đồ địa hình tỷ lệ 1:2.000, 1:5.000, 1:10.000 và 1:25.000 gồm 6 nhóm chính: cơ sở toán học, dân cư, giao thông, thủy văn, địa hình, thực vật và biên giới – địa giới.',
      'Phương pháp triển vẽ khung toán học, thành lập và biên tập bản đồ địa hình từ tài liệu gốc.',
    ],
    sources: [
      { title: 'Giáo trình Bản đồ địa hình — Phần 1 & Phần 2 (Nhữ Thị Xuân)', kind: 'Giáo trình' },
      { title: 'Khái quát hóa các yếu tố nội dung bản đồ địa hình', kind: 'Bài giảng' },
      { title: 'Phụ lục ký hiệu bản đồ địa hình tỷ lệ 1:2.000 và 1:5.000', kind: 'Quy phạm' },
      { title: 'Phụ lục ký hiệu bản đồ địa hình tỷ lệ 1:10.000 và 1:25.000', kind: 'Quy phạm' },
    ],
    tools: ['webgis', 'terrain3d'],
    sourceFolder: '04_Hoc_Ky_4/BandoDiaHinh',
  },
  {
    id: 'bien-tap-ban-do-so',
    semester: 4,
    title: 'Biên tập bản đồ số',
    summary:
      'Ứng dụng MicroStation, Mapping Office và quy chuẩn ký hiệu để nhập điểm đo, số hóa các lớp địa lý và biên tập bản đồ số.',
    status: 'ready',
    points: [
      'Tổng quan bộ phần mềm biên tập bản đồ chuyên ngành: MicroStation SE, Mapping Office, FAMIS và MapSubject.',
      'Thiết lập seed file chuẩn hệ quy chiếu VN-2000 và cấu trúc lớp (level) cho từng nhóm đối tượng bản đồ.',
      'Quy trình nhập tọa độ ngoại nghiệp (*.txt, *.asc), phun điểm, nối điểm theo sơ họa và làm sạch hình học.',
      'Số hóa tách lớp các nhóm yếu tố nội dung: dân cư, giao thông, thủy hệ, thực vật, địa hình (độ cao) và ranh giới.',
      'Biên tập trình bày và chuẩn hóa ký hiệu bản đồ địa hình tỷ lệ 1:2.000, 1:5.000 theo Thông tư 19/2019/TT-BTNMT.',
      'Đối chiếu quy định biên tập bản đồ địa chính số theo Thông tư 26/2024/TT-BTNMT và hoàn thiện khung, ghi chú in ấn.',
    ],
    sources: [
      { title: 'Tài liệu hướng dẫn phần mềm MicroStation SE', kind: 'Thực hành' },
      { title: 'Bài giảng Tin học chuyên ngành Quản lý đất đai (ThS. Trương Đỗ Minh Phượng)', kind: 'Bài giảng' },
      { title: 'Thông tư 19/2019/TT-BTNMT về nội dung và ký hiệu bản đồ địa hình 1:2.000, 1:5.000', kind: 'Quy phạm' },
      { title: 'Thông tư 26/2024/TT-BTNMT về đo đạc lập bản đồ địa chính', kind: 'Quy phạm' },
      { title: 'Bài thực hành phun điểm, nối điểm theo sơ họa và số hóa lớp địa hình', kind: 'Thực hành' },
    ],
    tools: ['webgis', 'vn2000'],
    sourceFolder: '04_Hoc_Ky_4/bien_tap_ban_do_so',
  },
  {
    id: 'binh-sai-luoi-trac-dia',
    semester: 4,
    title: 'Bình sai lưới trắc địa',
    summary:
      'Xây dựng mô hình bình sai điều kiện và bình sai gián tiếp theo nguyên lý bình phương nhỏ nhất để xử lý và đánh giá độ chính xác lưới.',
    status: 'ready',
    points: [
      'Bản chất bài toán bình sai: sử dụng nguyên lý số bình phương nhỏ nhất để xác định giá trị hợp lý nhất của các đại lượng trong mạng lưới có trị đo dư.',
      'Bình sai điều kiện (Condition Adjustment): xác định số phương trình điều kiện (r = n − t), lập ma trận hệ số điều kiện, hệ phương trình chuẩn số liên hệ và tính số hiệu chỉnh trị đo.',
      'Bình sai gián tiếp (tham số): thiết lập hệ phương trình số hiệu chỉnh tuyến tính hóa theo ẩn số tọa độ hoặc độ cao cho lưới mặt bằng và lưới độ cao.',
      'Thiết lập ma trận trọng số cho các trị đo khác độ chính xác (ví dụ lưới độ cao dùng P_i = 1/S_i theo chiều dài tuyến đo hoặc trọng số đơn vị).',
      'Giải hệ phương trình chuẩn, tính trị bình sai cuối cùng và kiểm tra điều kiện khép sau bình sai.',
      'Đánh giá độ chính xác sau bình sai: sai số trung phương trọng số đơn vị, sai số vị trí điểm yếu nhất và độ tin cậy của mạng lưới.',
      'Ứng dụng phần mềm DPSurvey để tự động hóa ước tính, bình sai lưới mặt bằng – độ cao và xuất báo cáo đánh giá độ chính xác.',
    ],
    sources: [
      { title: 'Bài giảng Bình sai lưới trắc địa (ThS. Đoàn Thị Bích Ngọc, HCMUNRE)', kind: 'Bài giảng' },
      { title: 'Bình sai điều kiện lưới độ cao', kind: 'Bài giảng' },
      { title: 'Hướng dẫn sử dụng phần mềm trắc địa DPSurvey (Võ Thanh Phong)', kind: 'Thực hành' },
      { title: 'Tóm tắt công thức bình sai lưới độ cao và lưới mặt bằng', kind: 'Tham khảo' },
    ],
    tools: ['webgis'],
    sourceFolder: '04_Hoc_Ky_4/Binh_sai_luoi_trac_dia',
  },
  {
    id: 'co-so-do-anh',
    semester: 4,
    title: 'Cơ sở đo ảnh',
    summary:
      'Cơ sở hình học phép chiếu xuyên tâm của ảnh chụp hàng không, thị sai lập thể, quy trình định hướng ảnh và nắn chỉnh địa hình.',
    status: 'ready',
    points: [
      'Bốn giai đoạn phát triển của trắc địa ảnh: bàn đạc ảnh (đồ giải), đo ảnh tương tự quang cơ, đo ảnh giải tích và đo ảnh số hiện đại.',
      'Quan hệ hình học của ảnh đơn theo phép chiếu xuyên tâm: tiêu cự, độ cao bay chụp, tỷ lệ ảnh và độ phủ dọc – độ phủ ngang giữa các tấm ảnh.',
      'Các nguồn xê dịch vị trí điểm ảnh do góc nghiêng buồng chụp và chênh cao địa hình thực tế.',
      'Nguyên lý quan sát lập thể, thị sai ngang – thị sai dọc trên cặp ảnh lập thể để khôi phục thông tin độ cao 3D.',
      'Quy trình định hướng ảnh trong đo ảnh: định hướng trong, định hướng tương đối và định hướng tuyệt đối về hệ tọa độ trắc địa.',
      'Cơ sở nắn chỉnh ảnh, tạo mô hình số độ cao (DEM/DSM) và ảnh trực giao (Orthophoto) phục vụ thành lập bản đồ.',
    ],
    sources: [
      { title: 'Cơ sở đo ảnh (Trương Anh Kiệt, Phạm Vọng Thành)', kind: 'Giáo trình' },
      { title: 'Đề cương Trắc địa ảnh — Các giai đoạn phát triển và ứng dụng', kind: 'Bài giảng' },
      { title: 'Hệ thống khái niệm, công thức và bài tập Cơ sở đo ảnh', kind: 'Tham khảo' },
    ],
    tools: ['terrain3d'],
    sourceFolder: '04_Hoc_Ky_4/Co_so_do_anh',
  },
  {
    id: 'co-so-trac-dia-cong-trinh',
    semester: 4,
    title: 'Cơ sở trắc địa công trình',
    summary:
      'Công tác trắc địa phục vụ khảo sát, xây dựng lưới thi công, bố trí công trình ra thực địa và đo vẽ hoàn công.',
    status: 'ready',
    points: [
      'Vai trò của trắc địa xuyên suốt vòng đời công trình: khảo sát, thiết kế, thi công, nghiệm thu hoàn công và khai thác vận hành.',
      'Xây dựng lưới khống chế mặt bằng và lưới khống chế độ cao phục vụ thi công công trình trong hệ tọa độ thống nhất.',
      'Đo vẽ bản đồ địa hình tỷ lệ lớn (1:500 – 1:5.000) trong trắc địa công trình gồm bản đồ khảo sát, bản đồ hoàn công và bản đồ kiểm kê.',
      'Bản chất công tác bố trí công trình là quá trình ngược với đo vẽ bản đồ, yêu cầu độ chính xác cao hơn theo hệ trục dọc, trục ngang và cao độ thiết kế.',
      'Các phương pháp bố trí điểm mặt bằng, bố trí độ cao thiết kế và kiểm soát độ thẳng đứng kết cấu trên địa hình bằng phẳng lẫn địa hình dốc.',
      'Đo vẽ hoàn công công trình và thực hành thao tác giả lập máy toàn đạc điện tử Leica FlexLine TS02/06/09.',
    ],
    sources: [
      { title: 'Bài giảng Cơ sở Trắc địa công trình — Chương 1, 2, 3 (Nguyễn Hữu Đức)', kind: 'Bài giảng' },
      { title: 'Leica FlexLine TS02/06/09 User Manual & Simulator Quickguide', kind: 'Thực hành' },
      { title: 'Tổng hợp quy trình và kỹ thuật Cơ sở Trắc địa công trình', kind: 'Tham khảo' },
    ],
    tools: ['webgis', 'vn2000'],
    sourceFolder: '04_Hoc_Ky_4/Co_so_trac_dia_cong_trinh',
  },
  {
    id: 'do-dac-dia-chinh',
    semester: 4,
    title: 'Đo đạc địa chính',
    summary:
      'Quy trình công nghệ đo đạc lập bản đồ địa chính từ lưới khống chế đến đo vẽ chi tiết thửa đất theo khung pháp lý hiện hành.',
    status: 'ready',
    points: [
      'Khái niệm và phân biệt bản đồ địa chính gốc, bản đồ địa chính, trích đo địa chính và các thành phần hồ sơ địa chính (sổ địa chính, sổ mục kê, sổ theo dõi biến động).',
      'Quy trình công nghệ 5 bước thành lập bản đồ địa chính bằng phương pháp toàn đạc: lưới tọa độ địa chính → lưới khống chế đo vẽ → đo chi tiết → biên tập bản đồ gốc → biên tập bản đồ địa chính.',
      'Hệ thống lưới tọa độ địa chính (lưới địa chính cơ sở tương đương hạng III và lưới địa chính) xây dựng bằng công nghệ GNSS hoặc đường chuyền.',
      'Đo vẽ chi tiết ranh giới thửa đất, loại đất và địa vật liên quan bằng phương pháp tọa độ cực và giao hội cạnh tại thực địa.',
      'Cơ sở chia mảnh bản đồ địa chính và quy chuẩn kỹ thuật lưới tọa độ theo Thông tư 973/2001/TT-TCĐC.',
      'Cập nhật quy định kỹ thuật đo đạc lập bản đồ địa chính theo Thông tư 26/2024/TT-BTNMT và QCVN 80:2024/BTNMT.',
    ],
    sources: [
      { title: 'Bài giảng Đo đạc địa chính — Chương 1 & Chương 2', kind: 'Bài giảng' },
      { title: 'Thông tư 26/2024/TT-BTNMT quy định kỹ thuật về đo đạc lập bản đồ địa chính', kind: 'Quy phạm' },
      { title: 'QCVN 80:2024/BTNMT về đo đạc lập bản đồ địa chính', kind: 'Quy phạm' },
      { title: 'Thông tư 973/2001/TT-TCĐC hướng dẫn áp dụng hệ quy chiếu VN-2000', kind: 'Quy phạm' },
    ],
    tools: ['vn2000', 'webgis'],
    sourceFolder: '04_Hoc_Ky_4/Do_dac_dia_chinh',
  },
  {
    id: 'trac-dia-cao-cap-dai-cuong',
    semester: 4,
    title: 'Trắc địa cao cấp đại cương',
    summary:
      'Nghiên cứu hình dạng, kích thước, trọng trường Trái Đất, hình học Ellipsoid và các phép chuyển đổi hệ tọa độ độ chính xác cao.',
    status: 'ready',
    points: [
      'Nhiệm vụ và vai trò đầu tàu của Trắc địa cao cấp trong việc xác định kích thước, hình dạng, trọng trường Trái Đất và biến đổi theo thời gian.',
      'Hình học mặt Ellipsoid tròn xoay, bán kính cong kinh tuyến – vòng thẳng đứng đầu và đường trắc địa trên bề mặt Ellipsoid.',
      'Các hệ tọa độ không gian và trắc địa: chuyển đổi hai chiều giữa tọa độ trắc địa (B, L, H) và tọa độ vuông góc không gian (X, Y, Z).',
      'Phép chiếu Gauss-Krüger và bài toán thuận (B, L → x, y) lẫn bài toán nghịch (x, y → B, L) trên mặt phẳng chiếu.',
      'Tính toán chuyển đổi tọa độ giữa các hệ quy chiếu và giữa múi chiếu phục vụ khảo sát, thiết kế và thi công công trình.',
      'Mối liên hệ giữa lưới trắc địa cao cấp quốc gia với các bài toán trắc địa phổ thông, định vị vệ tinh và khoa học Trái Đất.',
    ],
    sources: [
      { title: 'Giáo trình Trắc địa cao cấp (Tài liệu giảng dạy 2011)', kind: 'Giáo trình' },
      { title: 'Bài giảng Trắc địa cao cấp đại cương — Chương I (TS. Đỗ Minh Tuấn)', kind: 'Bài giảng' },
      { title: 'Tính toán chuyển đổi tọa độ trong xây dựng (PGS.TS. Phạm Văn Chuyên, 2024)', kind: 'Giáo trình' },
      { title: 'Chuyển đổi tọa độ BLH ↔ XYZ và phép chiếu Gauss-Krüger', kind: 'Thực hành' },
    ],
    tools: ['vn2000'],
    sourceFolder: '04_Hoc_Ky_4/Trac_dia_cao_cap_dai_cuong',
  },

  // ─── HK5 ───────────────────────────────────────────────────────
  {
    id: 'ban-do-dia-chinh',
    semester: 5,
    title: 'Bản đồ địa chính',
    summary:
      'Cấu trúc nội dung, hệ ký hiệu, phân loại đất và công tác nội nghiệp biên tập hoàn chỉnh tờ bản đồ địa chính.',
    status: 'ready',
    points: [
      'Yêu cầu pháp lý và 12 nhóm yếu tố nội dung của bản đồ địa chính: điểm khống chế, địa giới hành chính, ranh giới thửa đất, loại đất, dáng đất và khung phụ trợ.',
      'Phân loại ba nhóm ký hiệu bản đồ địa chính (theo tỷ lệ, nửa theo tỷ lệ, không theo tỷ lệ), nguyên tắc định vị ký hiệu và quy định mã màu tiêu chuẩn.',
      'Hệ thống phân loại mục đích sử dụng đất chi tiết đến từng thửa (nhóm đất nông nghiệp, đất phi nông nghiệp và đất chưa sử dụng).',
      'Tiêu chuẩn kỹ thuật lưới đường chuyền địa chính, lưới GNSS địa chính và lưới khống chế đo vẽ làm khung định vị tờ bản đồ.',
      'Công tác nội nghiệp thành lập bản đồ địa chính: đóng vùng thửa đất, kiểm tra tiếp biên, tính diện tích và đánh số thứ tự thửa đất theo quy định.',
      'Quy trình biên tập từ bản đồ địa chính gốc thành tờ bản đồ địa chính hoàn chỉnh phục vụ đăng ký quyền sử dụng đất.',
    ],
    sources: [
      { title: 'Những kiến thức cơ bản về bản đồ địa chính — Chương 1', kind: 'Bài giảng' },
      { title: 'Thành lập bản đồ địa chính bằng phương pháp toàn đạc — Chương 2', kind: 'Bài giảng' },
    ],
    tools: ['webgis', 'vn2000'],
    sourceFolder: '05_Hoc_Ky_5/Ban_do_dia_chinh',
  },
  {
    id: 'co-so-vien-tham',
    semester: 5,
    title: 'Cơ sở viễn thám',
    summary:
      'Cơ sở vật lý bức xạ điện từ, các loại cảm biến quang học – nhiệt – vi ba và nguyên lý thu nhận, hiển thị ảnh vệ tinh.',
    status: 'ready',
    points: [
      'Bản chất viễn thám là thu nhận thông tin bề mặt Trái Đất từ xa qua năng lượng bức xạ điện từ phản xạ hoặc phát xạ mà không tiếp xúc trực tiếp.',
      'Phổ điện từ, quá trình tương tác bức xạ với khí quyển (tán xạ, hấp thụ, cửa sổ khí quyển) và đặc trưng phản xạ phổ của thực vật, đất, nước.',
      'Phân biệt viễn thám thụ động và viễn thám chủ động (Radar vi ba, LiDAR) cùng các nền tảng mang cảm biến trên mặt đất, máy bay và vệ tinh.',
      'Bốn độ phân giải cốt lõi quyết định chất lượng ảnh viễn thám: không gian (kích thước pixel), phổ, bức xạ và thời gian.',
      'Nguyên lý hoạt động của hệ thống thu ảnh đa phổ, viễn thám hồng ngoại nhiệt và ảnh vệ tinh quan sát Trái Đất.',
      'Thực hành mở, tổ hợp kênh màu, tách phổ và sử dụng thư viện phổ cơ bản trên phần mềm ENVI.',
    ],
    sources: [
      { title: 'Giáo trình Viễn thám (PGS.TS. Lê Văn Trung)', kind: 'Giáo trình' },
      { title: 'Cơ sở Viễn thám — Phần 1: Tổng quan, hệ thu ảnh đa phổ và hồng ngoại nhiệt', kind: 'Bài giảng' },
      { title: 'Fundamentals of Remote Sensing (Canada Centre for Remote Sensing)', kind: 'Tham khảo' },
      { title: 'Hướng dẫn sử dụng phần mềm ENVI', kind: 'Thực hành' },
    ],
    tools: ['webgis'],
    sourceFolder: '05_Hoc_Ky_5/Co_so_vien_tham',
  },
  {
    id: 'do-dac-dia-hinh',
    semester: 5,
    title: 'Đo đạc địa hình',
    summary:
      'Quy trình chia mảnh, xây dựng lưới khống chế mặt bằng – độ cao và đo vẽ chi tiết thành lập bản đồ địa hình theo Thông tư 68.',
    status: 'ready',
    points: [
      'Hệ thống chia mảnh và đánh số hiệu bản đồ địa hình các tỷ lệ từ 1:1.000.000 đến 1:500, xác định tọa độ 4 góc khung Tây Bắc – Đông Bắc – Tây Nam – Đông Nam.',
      'Biểu diễn địa vật theo 3 loại ký hiệu và thể hiện dáng đất bằng đường bình độ, ghi chú độ cao cùng yêu cầu sai số trung phương độ cao.',
      'Phân cấp lưới khống chế mặt bằng địa hình: lưới cấp 1, lưới cấp 2 và lưới khống chế đo vẽ với các chỉ tiêu độ chính xác và mật độ điểm.',
      'Xây dựng lưới khống chế độ cao từ thủy chuẩn nhà nước đến thủy chuẩn kỹ thuật (quy định khoảng cách máy – mia và đo khép tuyến).',
      'Quy trình ngoại nghiệp đo vẽ chi tiết dáng đất và địa vật (điểm mia, giao thông, thủy hệ, công trình) và kỹ thuật đi gương hiệu quả.',
      'Nội nghiệp biên vẽ, kiểm tra nghiệm thu, đóng gói và giao nộp sản phẩm theo Thông tư 68/2015/TT-BTNMT.',
    ],
    sources: [
      { title: 'Bài giảng Đo đạc bản đồ địa hình (HCMUNRE)', kind: 'Bài giảng' },
      { title: 'Thông tư 68/2015/TT-BTNMT quy định kỹ thuật đo đạc trực tiếp địa hình', kind: 'Quy phạm' },
      { title: 'Giáo trình Bản đồ địa hình (Nhữ Thị Xuân)', kind: 'Giáo trình' },
      { title: 'Hướng dẫn tính chia mảnh và tọa độ góc khung bản đồ địa hình', kind: 'Tham khảo' },
    ],
    tools: ['terrain3d', 'webgis'],
    sourceFolder: '05_Hoc_Ky_5/Do_dac_dia_hinh',
  },
  {
    id: 'he-thong-dinh-vi-toan-cau',
    semester: 5,
    title: 'Hệ thống định vị toàn cầu',
    summary:
      'Kiến trúc hệ thống GPS/GNSS, cấu trúc tín hiệu sóng mang – mã, nguồn sai số, chế độ đo tĩnh/RTK và chuyển tọa độ về VN-2000.',
    status: 'ready',
    points: [
      'Cấu trúc ba phân đoạn của hệ thống GPS (không gian vệ tinh, điều khiển mặt đất và người dùng máy thu) cùng khái niệm định vị và dẫn đường.',
      'Nguyên tắc định vị trong hệ tọa độ cố định tâm Trái Đất (ECEF), đo khoảng cách giả bằng mã và đo pha sóng mang.',
      'Cấu trúc tín hiệu vệ tinh GPS gồm sóng mang L1/L2, mã C/A và P(Y) và bản tin điều hướng chứa lịch vệ tinh để tính tọa độ vệ tinh theo chuẩn IS-GPS-200.',
      'Phân tích các nguồn sai số chính: sai số đồng hồ và quỹ đạo vệ tinh, trễ tầng điện ly, trễ tầng đối lưu, đa đường truyền (multipath) và hệ số hình học DOP.',
      'Các chế độ định vị GNSS: định vị tuyệt đối, vi sai DGPS, đo tĩnh (Static), đo động thời gian thực (RTK), xử lý sau (PPK) và PPP.',
      'Chuyển đổi tọa độ giữa hệ WGS-84 của GNSS sang hệ quy chiếu quốc gia VN-2000 và thực hành xử lý dữ liệu GNSS bằng RTKLIB.',
    ],
    sources: [
      { title: 'Bài giảng Hệ thống Định vị Toàn cầu GPS — LT1 đến LT5 (ThS. Nguyễn Duy Liêm)', kind: 'Bài giảng' },
      { title: 'Giáo trình Hệ thống Định vị Toàn cầu', kind: 'Giáo trình' },
      { title: 'Coordinates Transformation Between WGS-84 and VN-2000 (HUMG)', kind: 'Tham khảo' },
      { title: 'RTKLIB Demo5 User Manual', kind: 'Thực hành' },
    ],
    tools: ['vn2000', 'webgis'],
    sourceFolder: '05_Hoc_Ky_5/He_thong_dinh_vi_toan_cau',
  },
  {
    id: 'thanh-lap-ban-do-tu-anh-hang-khong',
    semester: 5,
    title: 'Thành lập bản đồ từ ảnh hàng không',
    summary:
      'Quy trình tăng dày khống chế ảnh, nắn chỉnh ảnh, đoán đọc điều vẽ và xử lý ảnh UAV trên Agisoft Metashape theo Thông tư 07/2021.',
    status: 'ready',
    points: [
      'So sánh ba phương pháp thành lập bản đồ (đo vẽ trực tiếp, biên tập trong phòng và đo vẽ từ ảnh hàng không) theo độ chính xác, chi phí và phạm vi ứng dụng.',
      'Công tác khống chế ảnh ngoại nghiệp (điểm GCP) và tăng dày khống chế ảnh để liên kết khối ảnh vào hệ tọa độ trắc địa.',
      'Quá trình nắn chỉnh ảnh nhằm loại trừ sai số xê dịch do góc nghiêng buồng chụp và hạn chế sai số do chênh cao địa hình, tạo ảnh trực giao.',
      'Các phương pháp đo vẽ ảnh trong phòng và nguyên tắc đoán đọc – điều vẽ ảnh dựa trên đặc trưng quang học, hình học và phân bố địa lý.',
      'Quy trình xử lý dữ liệu bay chụp UAV trên Agisoft Metashape: chuẩn bị ảnh và GCP/tie points, căn chỉnh khối ảnh, phân mảnh dự án lớn và xuất Orthomosaic/DEM.',
      'Quy định kỹ thuật thu nhận và xử lý dữ liệu ảnh số từ tàu bay không người lái (UAV) phục vụ CSDL nền địa lý 1:2.000, 1:5.000 và bản đồ 1:500, 1:1.000 theo Thông tư 07/2021/TT-BTNMT.',
    ],
    sources: [
      { title: 'Bài giảng Phương pháp thành lập bản đồ từ ảnh hàng không — Chương 1 đến 4 (Trần Ngọc Huyền Trang)', kind: 'Bài giảng' },
      { title: 'Thông tư 07/2021/TT-BTNMT về thu nhận và xử lý dữ liệu ảnh số từ UAV', kind: 'Quy phạm' },
      { title: 'Hướng dẫn cơ bản xử lý ảnh UAV bằng Agisoft Metashape', kind: 'Thực hành' },
      { title: 'Photogrammetry & Remote Sensing (UOU Reference)', kind: 'Tham khảo' },
    ],
    tools: ['terrain3d', 'webgis'],
    sourceFolder: '05_Hoc_Ky_5/Phuong_phap_thanh_lap_ban_do_tu_anh_hang_khong',
  },
  {
    id: 'thuc-tap',
    semester: 5,
    title: 'Thực tập',
    summary:
      'Đợt thực tập tổng hợp ngoại nghiệp – nội nghiệp gồm xây dựng lưới GNSS/toàn đạc, đo đạc địa hình và đo đạc địa chính.',
    status: 'ready',
    points: [
      'Quy định an toàn lao động ngoại nghiệp và vận hành bộ thiết bị thực tế: máy thu GNSS Stonex S850+, máy toàn đạc điện tử Leica TS02 và máy thủy chuẩn Pentax AL-241.',
      'Nguyên lý đo dài điện tử bằng sóng điện từ và quy trình đo góc toàn vòng, đo cạnh, đo chênh cao xây dựng lưới khống chế thực tập.',
      'Ngoại nghiệp đo vẽ chi tiết địa chính (ranh thửa, giao thông, công trình) và biên tập bản đồ địa chính tỷ lệ 1:500 trên MicroStation SE + FAMIS theo Thông tư 26/2024/TT-BTNMT.',
      'Ngoại nghiệp đo vẽ bản đồ địa hình tỷ lệ 1:2.000 và quy trình nội nghiệp tạo mô hình bề mặt, vẽ đường đồng mức bằng Surfer 9 theo Thông tư 68/2015/TT-BTNMT.',
      'Kiểm tra sai số khép, lọc trùng điểm đo chi tiết, kiểm soát tỷ lệ in ấn thực tế (lưới tọa độ và thước tỷ lệ) trước khi bàn giao sản phẩm.',
    ],
    sources: [
      { title: 'STONEX S850+ GNSS Receiver User Manual', kind: 'Thực hành' },
      { title: 'Giáo trình Đo dài điện tử', kind: 'Giáo trình' },
      { title: 'Hướng dẫn Surfer 9 biên tập bản đồ địa hình và công tác ngoại nghiệp địa chính', kind: 'Thực hành' },
      { title: 'Thông tư 26/2024/TT-BTNMT & Thông tư 68/2015/TT-BTNMT', kind: 'Quy phạm' },
    ],
    tools: ['webgis', 'vn2000', 'terrain3d'],
    sourceFolder: '05_Hoc_Ky_5/THUC_TAP',
  },
  {
    id: 'xay-dung-luoi',
    semester: 5,
    title: 'Xây dựng lưới',
    summary:
      'Thiết kế đồ hình, phân cấp lưới khống chế tọa độ – độ cao quốc gia và ước tính độ chính xác lưới trước khi đo đạc theo QCVN 04:2009.',
    status: 'ready',
    points: [
      'Khái niệm, mục đích và phân loại lưới khống chế trắc địa mặt bằng và độ cao nhà nước theo cấp hạng và phương pháp xây dựng.',
      'Quy định kỹ thuật xây dựng lưới tọa độ quốc gia (cấp 0, hạng I, II, III) về mật độ điểm, cấu trúc đồ hình và yêu cầu đo đạc theo QCVN 04:2009/BTNMT.',
      'Nguyên tắc thiết kế mạng lưới khống chế: chọn điểm mốc ổn định, đảm bảo điều kiện thông hướng hoặc góc ngưỡng vệ tinh và tối ưu hình học lưới.',
      'Bài toán ước tính độ chính xác trước khi đo cho lưới độ cao và lưới tọa độ 2D bằng phép tính ma trận trọng số ngược.',
      'Đánh giá sai số vị trí điểm yếu nhất, elip sai số và điều chỉnh phương án đo (tăng số lần đo, bổ sung cạnh/góc) để đạt chỉ tiêu kỹ thuật.',
      'Ứng dụng thiết kế lưới khống chế cơ sở không gian trong công trình đặc thù như nhà siêu cao tầng.',
    ],
    sources: [
      { title: 'Bài giảng Xây dựng lưới trắc địa (HCMUNRE)', kind: 'Bài giảng' },
      { title: 'Bài giảng Xây dựng lưới tổng hợp', kind: 'Giáo trình' },
      { title: 'QCVN 04:2009/BTNMT — Quy chuẩn kỹ thuật quốc gia về xây dựng lưới tọa độ', kind: 'Quy phạm' },
      { title: 'Xây dựng lưới khống chế cơ sở không gian một cấp cho nhà siêu cao tầng (Vũ Thái Hà, IBST)', kind: 'Tham khảo' },
    ],
    tools: ['webgis', 'vn2000'],
    sourceFolder: '05_Hoc_Ky_5/Xay_dung_luoi',
  },

  // ─── HK6 ───────────────────────────────────────────────────────
  {
    id: 'dia-tin-hoc',
    semester: 6,
    title: 'Địa tin học',
    summary:
      'Khung chương trình định hướng Địa tin học từ học kỳ 6 kết hợp tự động hóa xử lý dữ liệu không gian bằng Python cho ArcGIS và MATLAB.',
    status: 'ready',
    points: [
      'Khung chương trình đào tạo chuyên ngành Kỹ thuật Trắc địa – Bản đồ (ban hành 2024) và lộ trình các học phần định hướng Địa tin học từ học kỳ 6.',
      'Tổ chức các định dạng dữ liệu GIS cốt lõi khi tự động hóa: GRID Raster, Shapefile, bảng dBASE, Layer file và Geodatabase.',
      'Lập trình Python trong môi trường ArcGIS (ArcPy): cấu trúc ngôn ngữ, truyền tham số đầu vào cho script và tự động hóa tác vụ địa không gian lặp lại.',
      'Nền tảng tính toán ma trận và trực quan hóa dữ liệu kỹ thuật bằng MATLAB: biểu diễn ma trận tọa độ điểm đo, tính khoảng cách và vẽ mặt cắt địa hình.',
      'Kết nối giữa các học phần cốt lõi học kỳ 6: CSDL không gian, Phân tích không gian, Thống kê không gian và Xử lý ảnh vệ tinh.',
    ],
    sources: [
      { title: 'Python for ArcGIS (Laura Tateosian, Springer 2015)', kind: 'Giáo trình' },
      { title: 'Lộ trình thực hành MATLAB cho tính toán trắc địa', kind: 'Thực hành' },
      { title: 'Chương trình đào tạo ngành Kỹ thuật Trắc địa – Bản đồ (HCMUNRE, 2024)', kind: 'Tham khảo' },
    ],
    tools: ['webgis'],
    sourceFolder: '06_Hoc_Ky_6/Dia_tin_hoc_tu_Ki_6',
  },
  {
    id: 'phan-tich-khong-gian',
    semester: 6,
    title: 'Phân tích không gian',
    summary:
      'Thực hành truy vấn thuộc tính – không gian, xử lý lớp đơn, chồng lớp đa tiêu chí và phân tích bề mặt DEM trên dữ liệu địa lý Việt Nam.',
    status: 'ready',
    points: [
      'Truy vấn thuộc tính và truy vấn quan hệ không gian trên các lớp dữ liệu ranh giới hành chính, đường bờ biển UTM và điểm dân cư Việt Nam.',
      'Phân tích lớp đơn: chuẩn hóa bảng thuộc tính, phân nhóm mật độ dân số quận/huyện TP.HCM và khai thác cấu trúc không gian của từng lớp riêng lẻ.',
      'Phân tích chồng lớp (Overlay) kết hợp nhiều lớp chuyên đề như hiện trạng sử dụng đất, ngập lụt ĐBSCL, lượng mưa Bắc Bộ và khu công nghiệp – giao thông TP.HCM.',
      'Phân tích biến động sử dụng đất và bài toán đánh giá đa vùng sinh thái – địa lý (Bidoup – Núi Bà, Bình Châu, Cà Mau, Tây Nguyên, Lâm Đồng).',
      'Phân tích bề mặt địa hình từ dữ liệu điểm cao độ và mô hình số độ cao DEM (Lâm Đồng): chiết xuất độ dốc và phân cấp mã độ dốc theo ngưỡng.',
    ],
    sources: [
      { title: 'Bộ dữ liệu thực hành Truy vấn không gian và Phân tích lớp đơn (TP.HCM & Việt Nam)', kind: 'Thực hành' },
      { title: 'Bộ dữ liệu thực hành Chồng lớp chuyên đề và Biến động sử dụng đất', kind: 'Thực hành' },
      { title: 'Bài thực hành Phân tích bề mặt DEM và phân cấp độ dốc Lâm Đồng', kind: 'Thực hành' },
    ],
    tools: ['webgis', 'terrain3d'],
    sourceFolder: '06_Hoc_Ky_6/PHAN TICH KHONG GIAN',
  },
  {
    id: 'thong-ke-khong-gian',
    semester: 6,
    title: 'Thống kê không gian',
    summary:
      'Định lượng sự phụ thuộc theo vị trí địa lý, cấu trúc lân cận, tự tương quan không gian và mô hình dự báo cho dữ liệu điểm, vùng và trường liên tục.',
    status: 'ready',
    points: [
      'Giới hạn của thống kê mô tả truyền thống: hai bản đồ có cùng trung bình và phương sai nhưng phân bố cụm hay xen kẽ mang ý nghĩa không gian hoàn toàn khác nhau.',
      'Định luật thứ nhất của Tobler làm trực giác nền tảng và ba câu hỏi cốt lõi: phân bố ra sao, các vị trí có phụ thuộc nhau không, và ước lượng nơi chưa quan trắc thế nào.',
      'Ảnh hưởng của hệ quy chiếu tọa độ (độ so với mét) và định nghĩa khoảng cách/lân cận (Euclid, mạng lưới, tiếp giáp vùng, bán kính cố định, k láng giềng gần nhất) đến kết luận thống kê.',
      'Hiện tượng tự tương quan không gian (tập trung, đều, phân tán) và tính không đồng nhất không gian khi quan hệ giữa các biến thay đổi theo khu vực.',
      'Bài toán thang không gian và hiệu ứng đơn vị diện tích khả biến (MAUP): đổi kích thước ô lưới hay ranh giới hành chính có thể làm thay đổi kết quả phân tích.',
      'Ba nhóm dữ liệu cốt lõi của thống kê không gian: quá trình điểm sự kiện, dữ liệu vùng hành chính và trường liên tục dùng cho nội suy – đánh giá độ bất định.',
    ],
    sources: [
      { title: 'Tổng quan về Thống kê không gian — Chương 1', kind: 'Bài giảng' },
      { title: 'Thống kê không gian: Tổng quan và các cách tiếp cận', kind: 'Bài giảng' },
    ],
    tools: ['webgis'],
    sourceFolder: '06_Hoc_Ky_6/THONG_KE_KHONG_GIAN',
  },
  {
    id: 'vien-tham',
    semester: 6,
    title: 'Viễn thám',
    summary:
      'Quy trình thực hành tải ảnh Landsat 8, tiền xử lý, phân loại lớp phủ mặt đất, đánh giá độ chính xác và ứng dụng giám sát biến động – nguy cơ cháy rừng.',
    status: 'ready',
    points: [
      'Thu thập dữ liệu ảnh vệ tinh Landsat (TM, ETM+, OLI) từ cổng USGS EarthExplorer/GloVis theo khu vực nghiên cứu và điều kiện metadata.',
      'Tiền xử lý ảnh trên ENVI: hiệu chỉnh bức xạ – khí quyển (FLAASH), gộp kênh, ghép ảnh, hiệu chỉnh hình học và cắt ảnh theo Shapefile hoặc ROI.',
      'Tăng cường chất lượng ảnh bằng kéo giãn biểu đồ (Linear, Equalization, Square Root), hòa trộn tăng độ nét (Pansharpening) và các bộ lọc nâng cao (Convolution, Morphology, Lee filter).',
      'Phân loại lớp phủ mặt đất: xây dựng khóa giải đoán, chọn mẫu huấn luyện, kiểm tra độ phân tách vùng mẫu và lọc nhiễu sau phân loại.',
      'Đánh giá độ chính xác phân loại bằng lấy mẫu ngẫu nhiên kiểm chứng và lập ma trận sai số (Confusion Matrix) trên ENVI và Excel.',
      'Chồng ảnh đa thời gian thành lập bản đồ biến động lớp phủ (ví dụ Lệ Thủy, Quảng Bình 2010–2020) và tích hợp GIS – viễn thám đánh giá nhạy cảm cháy rừng (VQG Tràm Chim, khung FAO).',
    ],
    sources: [
      { title: 'Thực hành xử lý và giải đoán ảnh viễn thám trên ENVI', kind: 'Thực hành' },
      { title: 'Đánh giá biến động lớp phủ mặt đất sử dụng dữ liệu viễn thám tại huyện Lệ Thủy (Tạp chí KH ĐH Huế, 2021)', kind: 'Tham khảo' },
      { title: 'Ứng dụng GIS và viễn thám thành lập bản đồ nhạy cảm cháy tại VQG Tràm Chim (ĐHQG-HCM, 2015)', kind: 'Tham khảo' },
      { title: 'Fire Management: Global Assessment 2006 (FAO Forestry Paper)', kind: 'Tham khảo' },
    ],
    tools: ['webgis'],
    sourceFolder: '06_Hoc_Ky_6/vientham',
  },
  {
    id: 'xay-dung-csdl-khong-gian',
    semester: 6,
    title: 'Xây dựng CSDL không gian',
    summary:
      'Thiết kế cơ sở dữ liệu không gian 3 mức (khái niệm, logic, vật lý), chuẩn hóa metadata, triển khai trên PostGIS và viết truy vấn không gian.',
    status: 'ready',
    points: [
      'Quy trình thiết kế CSDL không gian 3 mức: mức khái niệm (xác định thực thể, thuộc tính, quy tắc nghiệp vụ, bản số và quan hệ không gian), mức logic (chuyển ERD sang lược đồ quan hệ, chuẩn hóa, ràng buộc toàn vẹn) và mức vật lý.',
      'Thiết kế mức vật lý trên PostGIS: lựa chọn kiểu dữ liệu hình học, thiết lập hệ quy chiếu (WGS-84, UTM, VN-2000), chỉ mục không gian, trigger và view.',
      'Quy trình thu thập, làm sạch và kiểm chứng dữ liệu thực tế (OpenStreetMap kết hợp khảo sát GPS cầm tay) và đóng gói dữ liệu chuẩn mở GeoPackage (.gpkg) mở trên QGIS.',
      'Thực hành các nhóm truy vấn không gian PostGIS: tìm kiếm theo bán kính (ST_DWithin), láng giềng gần nhất (KNN <->), kiểm tra bao phủ (ST_Covers), chuyển phép chiếu tính diện tích (ST_Transform) và tự nối không gian.',
      'Xây dựng từ điển dữ liệu, kiểm tra chất lượng tự động bằng SQL và phân tích siêu dữ liệu (Metadata) theo các tiêu chí tính chính xác, đầy đủ, cập nhật, logic và mức chi tiết.',
    ],
    sources: [
      { title: 'Thiết kế và cài đặt CSDL không gian công viên TP.HCM trên PostGIS (SQL & GeoPackage)', kind: 'Thực hành' },
      { title: 'Phân tích và xây dựng Metadata lớp ranh giới hành chính cấp tỉnh Việt Nam', kind: 'Thực hành' },
    ],
    tools: ['webgis', 'vn2000'],
    sourceFolder: '06_Hoc_Ky_6/XAY_DUNG_CO_SO_DU_LIEU_KHONG_GIAN',
  },
  {
    id: 'the-hien-du-lieu-dia-ly',
    semester: 6,
    title: 'Thể hiện dữ liệu địa lý',
    summary: 'Học phần chuyên ngành học kỳ 6 về trực quan hóa và thiết kế biểu diễn dữ liệu địa lý.',
    status: 'missing',
    points: [],
    sources: [],
    tools: [],
    sourceFolder: '06_Hoc_Ky_6/THE_HIEN_DU_LIEU_DIA_LY',
  },
  {
    id: 'xu-ly-va-giai-doan-anh-ve-tinh',
    semester: 6,
    title: 'Xử lý và giải đoán ảnh vệ tinh',
    summary: 'Học phần chuyên ngành học kỳ 6 về xử lý số và giải đoán chuyên sâu ảnh vệ tinh viễn thám.',
    status: 'missing',
    points: [],
    sources: [],
    tools: [],
    sourceFolder: '06_Hoc_Ky_6/XU_LY_VA_GIAI_DOAN_ANH_VE_TINH',
  },
];

// Title search: every course whose name contains the query, with or without accents
export function filterCourses(courses, { semester = null, query = '' } = {}) {
  const normalizedQuery = normalizeText(query);

  return courses.filter((course) => {
    if (semester !== null && semester !== 'all' && course.semester !== Number(semester)) {
      return false;
    }
    if (!normalizedQuery) return true;
    return normalizeText(course.title).includes(normalizedQuery);
  });
}

// Looks into the whole course: first the phrase in the title, then the phrase in the text. Single
// words count only when the phrase occurs nowhere. Vietnamese terms are made of common syllables,
// so "bình sai" (adjustment) would otherwise find "trung bình" and "sai số" (mean, error).
//   returns [{ course, excerpt }]; excerpt { text, start, end } marks the first hit in the text
export function searchCourses(courses, { semester = null, query = '' } = {}) {
  const phrase = normalizeText(query).replace(/\s+/g, ' ');
  const inSemester = filterCourses(courses, { semester });
  if (!phrase) return inSemester.map((course) => ({ course, excerpt: null }));

  const words = phrase.split(' ');
  const results = [];
  for (const course of inSemester) {
    const texts = [course.summary, ...course.points, ...course.sources.map((source) => source.title)];
    // One letter in, one letter out: positions in the plain text are positions in the original
    const plain = texts.map(normalizeText);
    const excerptFor = (needle) => {
      const index = plain.findIndex((text) => text.includes(needle));
      if (index < 0) return null;
      const start = plain[index].indexOf(needle);
      return { text: texts[index], start, end: start + needle.length };
    };
    const title = normalizeText(course.title);
    const everything = [title, ...plain].join(' ');
    if (title.includes(phrase)) results.push({ rank: 0, course, excerpt: null });
    else if (excerptFor(phrase)) results.push({ rank: 1, course, excerpt: excerptFor(phrase) });
    else if (words.every((word) => everything.includes(word))) {
      results.push({ rank: 2, course, excerpt: words.map(excerptFor).find(Boolean) ?? null });
    }
  }
  const phraseFound = results.some(({ rank }) => rank < 2);
  return results
    .filter(({ rank }) => rank < 2 || !phraseFound)
    .sort((a, b) => a.rank - b.rank)
    .map(({ course, excerpt }) => ({ course, excerpt }));
}
